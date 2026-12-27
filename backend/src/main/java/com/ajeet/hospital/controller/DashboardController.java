package com.ajeet.hospital.controller;

import com.ajeet.hospital.dto.AppointmentResponse;
import com.ajeet.hospital.dto.BillResponse;
import com.ajeet.hospital.dto.DashboardSummaryResponse;
import com.ajeet.hospital.entity.AppointmentStatus;
import com.ajeet.hospital.entity.PaymentStatus;
import com.ajeet.hospital.repository.DepartmentRepository;
import com.ajeet.hospital.repository.DoctorRepository;
import com.ajeet.hospital.repository.HospitalRepository;
import com.ajeet.hospital.repository.PatientRepository;
import com.ajeet.hospital.service.AppointmentService;
import com.ajeet.hospital.service.BillService;
import com.ajeet.hospital.service.MedicalRecordService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final AppointmentService appointmentService;
    private final BillService billService;
    private final MedicalRecordService medicalRecordService;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final HospitalRepository hospitalRepository;
    private final DepartmentRepository departmentRepository;

    public DashboardController(
            AppointmentService appointmentService,
            BillService billService,
            MedicalRecordService medicalRecordService,
            PatientRepository patientRepository,
            DoctorRepository doctorRepository,
            HospitalRepository hospitalRepository,
            DepartmentRepository departmentRepository) {
        this.appointmentService = appointmentService;
        this.billService = billService;
        this.medicalRecordService = medicalRecordService;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.hospitalRepository = hospitalRepository;
        this.departmentRepository = departmentRepository;
    }

    @PreAuthorize("isAuthenticated()")
    @GetMapping("/summary")
    public DashboardSummaryResponse getSummary(Authentication authentication) {
        String username = authentication.getName();
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));

        DashboardSummaryResponse summary = new DashboardSummaryResponse();
        summary.setRole(isAdmin ? "ADMIN" : "PATIENT");

        List<AppointmentResponse> appointments = isAdmin
                ? appointmentService.getAllAppointments()
                : appointmentService.getAppointmentsForPatient(username);

        summary.setTotalAppointments(appointments.size());
        summary.setUpcomingAppointments(appointments.stream()
                .filter(a -> a.getStatus() == AppointmentStatus.SCHEDULED
                        || a.getStatus() == AppointmentStatus.CONFIRMED)
                .count());
        summary.setCompletedAppointments(appointments.stream()
                .filter(a -> a.getStatus() == AppointmentStatus.COMPLETED)
                .count());
        summary.setCancelledAppointments(appointments.stream()
                .filter(a -> a.getStatus() == AppointmentStatus.CANCELLED)
                .count());

        summary.setRecentAppointments(appointments.stream()
                .sorted(Comparator.comparing(AppointmentResponse::getAppointmentDate,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(5)
                .toList());

        List<BillResponse> bills = isAdmin
                ? billService.getAllBills()
                : billService.getMyBills(username);

        List<BillResponse> pendingBills = bills.stream()
                .filter(b -> b.getPaymentStatus() == PaymentStatus.PENDING)
                .toList();

        summary.setPendingBillsCount(pendingBills.size());
        summary.setPendingBillsAmount(pendingBills.stream()
                .map(b -> b.getAmount() != null ? b.getAmount() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add));
        summary.setTotalPaidAmount(bills.stream()
                .filter(b -> b.getPaymentStatus() == PaymentStatus.PAID)
                .map(b -> b.getAmount() != null ? b.getAmount() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add));

        summary.setMedicalRecordsCount(isAdmin
                ? medicalRecordService.getAllMedicalRecords().size()
                : medicalRecordService.getMyMedicalRecords(username).size());

        if (isAdmin) {
            summary.setTotalPatients(patientRepository.findByActiveTrue().size());
            summary.setTotalDoctors(doctorRepository.findByActiveTrue().size());
            summary.setTotalHospitals(hospitalRepository.findByActiveTrue().size());
            summary.setTotalDepartments(departmentRepository.findByActiveTrue().size());
        }

        return summary;
    }
}
