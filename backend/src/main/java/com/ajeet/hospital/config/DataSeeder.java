package com.ajeet.hospital.config;

import com.ajeet.hospital.entity.*;
import com.ajeet.hospital.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

@Component
@ConditionalOnProperty(name = "medicare.seed.enabled", havingValue = "true")
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final HospitalRepository hospitalRepository;
    private final DepartmentRepository departmentRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final BillRepository billRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
            UserRepository userRepository,
            PatientRepository patientRepository,
            HospitalRepository hospitalRepository,
            DepartmentRepository departmentRepository,
            DoctorRepository doctorRepository,
            AppointmentRepository appointmentRepository,
            MedicalRecordRepository medicalRecordRepository,
            BillRepository billRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.patientRepository = patientRepository;
        this.hospitalRepository = hospitalRepository;
        this.departmentRepository = departmentRepository;
        this.doctorRepository = doctorRepository;
        this.appointmentRepository = appointmentRepository;
        this.medicalRecordRepository = medicalRecordRepository;
        this.billRepository = billRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (hospitalRepository.count() > 0 || userRepository.count() > 0) {
            return;
        }

        // 1. Hospitals
        Hospital h1 = new Hospital();
        h1.setName("MediCare Heart & Multispeciality Institute");
        h1.setLocation("Bengaluru");
        h1.setAddress("42 Residency Road, Ashok Nagar, Bengaluru 560025");
        h1.setPhone("+91 80 4123 7800");
        h1 = hospitalRepository.save(h1);

        Hospital h2 = new Hospital();
        h2.setName("MediCare Metro Medical Center");
        h2.setLocation("Mumbai");
        h2.setAddress("18 Marine Drive, Churchgate, Mumbai 400020");
        h2.setPhone("+91 22 2288 4500");
        h2 = hospitalRepository.save(h2);

        Hospital h3 = new Hospital();
        h3.setName("MediCare Apex Wellness & Trauma Hospital");
        h3.setLocation("New Delhi");
        h3.setAddress("105 Ring Road, South Extension, New Delhi 110049");
        h3.setPhone("+91 11 2625 9100");
        h3 = hospitalRepository.save(h3);

        // 2. Departments
        Department cardiology = createDept("Cardiology", "Bengaluru");
        Department neurology = createDept("Neurology", "Mumbai");
        Department oncology = createDept("Oncology", "New Delhi");
        Department orthopaedics = createDept("Orthopaedics", "Bengaluru");
        Department womenChild = createDept("Women & Child Care", "Mumbai");
        Department gastro = createDept("Gastroenterology", "New Delhi");

        // 3. Doctors
        Doctor d1 = createDoc("Dr. Ananya Sharma", "Cardiology", "+91 98450 11223", cardiology, h1);
        Doctor d2 = createDoc("Dr. Vikramaditya Nair", "Interventional Cardiology", "+91 98450 22334", cardiology, h1);
        Doctor d3 = createDoc("Dr. Rohan Kulkarni", "Neurology", "+91 98201 33445", neurology, h2);
        Doctor d4 = createDoc("Dr. Meera Iyer", "Oncology", "+91 98111 44556", oncology, h3);
        Doctor d5 = createDoc("Dr. Arjun Malhotra", "Orthopaedics", "+91 98451 55667", orthopaedics, h1);
        Doctor d6 = createDoc("Dr. Priya Deshmukh", "Women & Child Care", "+91 98202 66778", womenChild, h2);
        Doctor d7 = createDoc("Dr. Kabir Verma", "Gastroenterology", "+91 98112 77889", gastro, h3);
        Doctor d8 = createDoc("Dr. Nisha Kapoor", "Neurology", "+91 98203 88990", neurology, h2);

        // 4. Demo Users
        User admin = new User();
        admin.setUsername("admin");
        admin.setPassword(passwordEncoder.encode("Admin@123"));
        admin.setRole(Role.ADMIN);
        admin.setName("Dr. Ajeet Singh (Admin)");
        admin.setEmail("admin@medicare.health");
        admin.setPhone("+91 98100 00001");
        admin.setEnabled(true);
        userRepository.save(admin);

        User patientUser = new User();
        patientUser.setUsername("patient");
        patientUser.setPassword(passwordEncoder.encode("Patient@123"));
        patientUser.setRole(Role.PATIENT);
        patientUser.setName("Aarav Mehta");
        patientUser.setEmail("aarav.mehta@medicare.health");
        patientUser.setPhone("+91 98765 43210");
        patientUser.setEnabled(true);
        patientUser = userRepository.save(patientUser);

        Patient patient = new Patient();
        patient.setName("Aarav Mehta");
        patient.setDateOfBirth(LocalDate.of(1994, 5, 18));
        patient.setGender("Male");
        patient.setPhone("+91 98765 43210");
        patient.setEmail("aarav.mehta@medicare.health");
        patient.setAddress("Indiranagar 100 Feet Rd, Bengaluru");
        patient.setUser(patientUser);
        patient = patientRepository.save(patient);

        // 5. Sample Appointments
        Appointment pastAppt = new Appointment();
        pastAppt.setAppointmentDate(LocalDate.now().minusDays(12));
        pastAppt.setAppointmentTime(LocalTime.of(10, 30));
        pastAppt.setReason("Annual cardiac screening & ECG review");
        pastAppt.setStatus(AppointmentStatus.COMPLETED);
        pastAppt.setPatient(patient);
        pastAppt.setDoctor(d1);
        pastAppt = appointmentRepository.save(pastAppt);

        Appointment upcomingAppt = new Appointment();
        upcomingAppt.setAppointmentDate(LocalDate.now().plusDays(3));
        upcomingAppt.setAppointmentTime(LocalTime.of(11, 0));
        upcomingAppt.setReason("Neurology consultation for recurring migraines");
        upcomingAppt.setStatus(AppointmentStatus.CONFIRMED);
        upcomingAppt.setPatient(patient);
        upcomingAppt.setDoctor(d3);
        upcomingAppt = appointmentRepository.save(upcomingAppt);

        Appointment pendingAppt = new Appointment();
        pendingAppt.setAppointmentDate(LocalDate.now().plusDays(7));
        pendingAppt.setAppointmentTime(LocalTime.of(15, 30));
        pendingAppt.setReason("Sports knee recovery follow-up");
        pendingAppt.setStatus(AppointmentStatus.SCHEDULED);
        pendingAppt.setPatient(patient);
        pendingAppt.setDoctor(d5);
        pendingAppt = appointmentRepository.save(pendingAppt);

        // 6. Medical Record
        MedicalRecord record = new MedicalRecord();
        record.setRecordDate(LocalDate.now().minusDays(12));
        record.setDiagnosis("Normal Sinus Rhythm — Preventive Cardiac Check");
        record.setSymptoms("Mild seasonal fatigue, borderline blood pressure 128/82 mmHg");
        record.setPrescription("Continue brisk walking 30 mins/day; Vitamin D3 1000 IU once daily for 60 days; Follow up in 6 months.");
        record.setPatient(patient);
        record.setDoctor(d1);
        medicalRecordRepository.save(record);

        // 7. Bills
        Bill paidBill = new Bill();
        paidBill.setAmount(new BigDecimal("1450.00"));
        paidBill.setBillDate(LocalDate.now().minusDays(12));
        paidBill.setPaymentStatus(PaymentStatus.PAID);
        paidBill.setAppointment(pastAppt);
        billRepository.save(paidBill);

        Bill pendingBill = new Bill();
        pendingBill.setAmount(new BigDecimal("2200.00"));
        pendingBill.setBillDate(LocalDate.now());
        pendingBill.setPaymentStatus(PaymentStatus.PENDING);
        pendingBill.setAppointment(upcomingAppt);
        billRepository.save(pendingBill);

        System.out.println("[MediCare DataSeeder] Seeded hospitals, departments, doctors, and demo accounts (admin / Admin@123, patient / Patient@123).");
    }

    private Department createDept(String name, String location) {
        Department d = new Department();
        d.setName(name);
        d.setLocation(location);
        return departmentRepository.save(d);
    }

    private Doctor createDoc(String name, String spec, String phone, Department dept, Hospital hosp) {
        Doctor doc = new Doctor();
        doc.setName(name);
        doc.setSpecialization(spec);
        doc.setPhone(phone);
        doc.setDepartment(dept);
        doc.setHospital(hosp);
        return doctorRepository.save(doc);
    }
}
