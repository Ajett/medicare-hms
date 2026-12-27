package com.ajeet.hospital.service;

import com.ajeet.hospital.dto.*;
import com.ajeet.hospital.entity.AppointmentStatus;
import com.ajeet.hospital.entity.PaymentStatus;
import com.ajeet.hospital.repository.DepartmentRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.util.*;

@Service
public class AiChatService {

    private final DoctorService doctorService;
    private final HospitalService hospitalService;
    private final DepartmentRepository departmentRepository;
    private final AppointmentService appointmentService;
    private final BillService billService;
    private final RestClient restClient;

    @Value("${medicare.ai.provider:builtin}")
    private String aiProvider;

    @Value("${medicare.ai.api-key:}")
    private String aiApiKey;

    @Value("${medicare.ai.model:gpt-4o-mini}")
    private String aiModel;

    @Value("${medicare.ai.base-url:https://api.openai.com/v1}")
    private String aiBaseUrl;

    private static final Map<String, String> SYMPTOM_TO_SPECIALITY = Map.ofEntries(
            Map.entry("heart", "Cardiology"),
            Map.entry("chest pain", "Cardiology"),
            Map.entry("cardiac", "Cardiology"),
            Map.entry("bp", "Cardiology"),
            Map.entry("blood pressure", "Cardiology"),
            Map.entry("palpitation", "Cardiology"),
            Map.entry("cardio", "Cardiology"),
            Map.entry("brain", "Neurology"),
            Map.entry("headache", "Neurology"),
            Map.entry("migraine", "Neurology"),
            Map.entry("nerve", "Neurology"),
            Map.entry("seizure", "Neurology"),
            Map.entry("neuro", "Neurology"),
            Map.entry("stroke", "Neurology"),
            Map.entry("cancer", "Oncology"),
            Map.entry("tumor", "Oncology"),
            Map.entry("onco", "Oncology"),
            Map.entry("bone", "Orthopaedics"),
            Map.entry("joint", "Orthopaedics"),
            Map.entry("knee", "Orthopaedics"),
            Map.entry("back pain", "Orthopaedics"),
            Map.entry("fracture", "Orthopaedics"),
            Map.entry("ortho", "Orthopaedics"),
            Map.entry("child", "Women & Child Care"),
            Map.entry("baby", "Women & Child Care"),
            Map.entry("pediatric", "Women & Child Care"),
            Map.entry("pregnancy", "Women & Child Care"),
            Map.entry("gyne", "Women & Child Care"),
            Map.entry("women", "Women & Child Care"),
            Map.entry("stomach", "Gastroenterology"),
            Map.entry("acidity", "Gastroenterology"),
            Map.entry("digest", "Gastroenterology"),
            Map.entry("liver", "Gastroenterology"),
            Map.entry("gastro", "Gastroenterology")
    );

    public AiChatService(
            DoctorService doctorService,
            HospitalService hospitalService,
            DepartmentRepository departmentRepository,
            AppointmentService appointmentService,
            BillService billService) {
        this.doctorService = doctorService;
        this.hospitalService = hospitalService;
        this.departmentRepository = departmentRepository;
        this.appointmentService = appointmentService;
        this.billService = billService;
        this.restClient = RestClient.builder().build();
    }

    public List<String> getStarterSuggestions(boolean authenticated) {
        if (authenticated) {
            return List.of(
                    "Show my upcoming appointments & bills",
                    "Find a cardiologist near me",
                    "How do I book an appointment?",
                    "Show all MediCare hospital locations"
            );
        }
        return List.of(
                "Find a Cardiologist",
                "Show MediCare hospital locations",
                "How do I book an appointment?",
                "I have recurring headaches — which specialist?"
        );
    }

    public ChatResponse reply(ChatRequest request, String authenticatedUsername, boolean isAdmin) {
        String rawMessage = request.getMessage() == null ? "" : request.getMessage().trim();
        String msg = rawMessage.toLowerCase(Locale.ROOT);

        List<PublicDoctorResponse> allDoctors = doctorService.getPublicDoctors();
        List<PublicHospitalResponse> allHospitals = hospitalService.getPublicHospitals();

        ChatResponse response = buildGroundedResponse(
                rawMessage,
                msg,
                allDoctors,
                allHospitals,
                authenticatedUsername,
                isAdmin
        );

        // Enhance reply text with external LLM if configured and key is provided
        if (aiApiKey != null && !aiApiKey.isBlank() && !"builtin".equalsIgnoreCase(aiProvider)) {
            String llmReply = tryExternalLlm(request, allDoctors, allHospitals, authenticatedUsername);
            if (llmReply != null && !llmReply.isBlank()) {
                response.setReply(llmReply);
                response.setPoweredBy("MediCare CareAssist AI (" + aiModel + ")");
                return response;
            }
        }

        response.setPoweredBy("MediCare CareAssist AI");
        return response;
    }

    private ChatResponse buildGroundedResponse(
            String rawMessage,
            String msg,
            List<PublicDoctorResponse> allDoctors,
            List<PublicHospitalResponse> allHospitals,
            String username,
            boolean isAdmin) {

        ChatResponse res = new ChatResponse();

        // 1. Emergency triage check (highest priority)
        if (containsAny(msg, "emergency", "ambulance", "unconscious", "severe chest", "heart attack", "bleeding", "accident", "critical", "911", "108")) {
            res.setIntent("EMERGENCY");
            res.setReply(
                    "If this is a medical emergency, please call **108 / 112** or our 24/7 MediCare Emergency Desk at **+91 1800 123 4567** immediately, or visit the nearest MediCare Emergency & Trauma unit.\n\n" +
                    "Below are our hospital centers with emergency care:"
            );
            res.setHospitals(allHospitals.stream().limit(3).toList());
            res.setActions(List.of(
                    new ChatAction("View All Hospitals", "/hospitals"),
                    new ChatAction("Emergency Contact", "/contact")
            ));
            res.setSuggestions(List.of("Show hospital phone numbers", "Find a Cardiologist", "Find a Neurologist"));
            return res;
        }

        // 2. Greeting
        if (msg.matches("^(hi|hello|hey|namaste|hii|good morning|good afternoon|good evening)[!., ]*$")) {
            String greeting = username != null
                    ? "Hello **" + username + "**! Welcome back to **MediCare CareAssist**."
                    : "Hello! Welcome to **MediCare CareAssist** — your 24/7 healthcare support assistant.";
            res.setIntent("GREETING");
            res.setReply(greeting + "\n\nI can help you find specialist doctors, explore hospital locations, check appointment workflows, guide you with billing & records, or route symptoms to the right department. How can I help you today?");
            res.setActions(List.of(
                    new ChatAction("Find a Doctor", "/find-doctor"),
                    new ChatAction("Book Appointment", username != null ? "/appointments" : "/login"),
                    new ChatAction("Our Hospitals", "/hospitals")
            ));
            res.setSuggestions(getStarterSuggestions(username != null));
            return res;
        }

        // 3. Authenticated personal account status (my appointments / my bills)
        if (username != null && !isAdmin && containsAny(msg, "my appointment", "my bill", "my status", "upcoming", "pending bill", "my record", "mera appointment", "mera bill")) {
            return buildPersonalPortalSummary(username, msg, res);
        }

        // 4. Symptom / Speciality matching -> Recommend live DB doctors
        String matchedSpeciality = matchSpeciality(msg);
        String matchedLocation = matchLocation(msg, allHospitals);
        List<PublicDoctorResponse> matchedDoctors = filterDoctors(allDoctors, msg, matchedSpeciality, matchedLocation);

        if (matchedSpeciality != null || containsAny(msg, "doctor", "specialist", "dr.", "physician", "consult")) {
            res.setIntent("DOCTOR_SEARCH");
            List<PublicDoctorResponse> topDoctors = matchedDoctors.isEmpty()
                    ? allDoctors.stream().limit(4).toList()
                    : matchedDoctors.stream().limit(4).toList();

            if (!matchedDoctors.isEmpty()) {
                String specLabel = matchedSpeciality != null ? "**" + matchedSpeciality + "**" : "matching";
                res.setReply(
                        "Here are our top " + specLabel + " specialists available on MediCare" +
                        (matchedLocation != null ? " in **" + matchedLocation + "**" : "") +
                        ".\n\n*Note: For urgent or worsening symptoms, please seek immediate in-person clinical evaluation.*\n\nClick any doctor card below to view their profile and live time slots:"
                );
            } else {
                res.setReply("I couldn't find an exact doctor match for \"" + rawMessage + "\", so here are our available specialists across MediCare hospitals:");
            }

            res.setDoctors(topDoctors);
            res.setActions(List.of(
                    new ChatAction("Browse Full Doctor Directory", "/find-doctor"),
                    new ChatAction("Book an Appointment", username != null ? "/appointments" : "/login")
            ));
            res.setSuggestions(List.of("How do I book an appointment?", "Show hospital locations", "What are consultation hours?"));
            return res;
        }

        // 5. Hospital & Location Discovery
        if (containsAny(msg, "hospital", "location", "address", "branch", "center", "centre", "clinic", "bengaluru", "bangalore", "mumbai", "delhi", "near me")) {
            res.setIntent("HOSPITAL_INFO");
            List<PublicHospitalResponse> matchedHospitals = matchedLocation != null
                    ? allHospitals.stream().filter(h -> h.getLocation() != null && h.getLocation().toLowerCase(Locale.ROOT).contains(matchedLocation.toLowerCase(Locale.ROOT))).toList()
                    : allHospitals;

            if (matchedHospitals.isEmpty()) {
                matchedHospitals = allHospitals;
            }

            res.setReply("MediCare operates **" + allHospitals.size() + "** accredited healthcare centers" +
                    (matchedLocation != null ? " (filtered for **" + matchedLocation + "**)" : "") +
                    ". Select any hospital below to view its departments, address, and doctors:");
            res.setHospitals(matchedHospitals.stream().limit(4).toList());
            res.setActions(List.of(
                    new ChatAction("Explore All Hospitals", "/hospitals"),
                    new ChatAction("Find a Doctor", "/find-doctor")
            ));
            res.setSuggestions(List.of("Find a Cardiologist", "How do I book an appointment?", "Contact support"));
            return res;
        }

        // 6. Appointment booking & cancellation help
        if (containsAny(msg, "book", "appointment", "slot", "schedule", "reschedule", "cancel", "kaise book")) {
            res.setIntent("APPOINTMENT_HELP");
            res.setReply(
                    "Booking or managing an appointment on MediCare takes under a minute:\n" +
                    "1. **Choose a Doctor**: Browse [Find a Doctor](/find-doctor) by speciality or city.\n" +
                    "2. **Pick a Live Slot**: Select a date and available 30-minute clinic slot (9:00 AM – 5:30 PM).\n" +
                    "3. **Manage Anytime**: Signed-in patients can track status (`SCHEDULED` → `CONFIRMED` → `COMPLETED`) or cancel upcoming visits directly from **My Appointments**."
            );
            res.setActions(List.of(
                    new ChatAction(username != null ? "Open My Appointments" : "Sign In to Book", username != null ? "/appointments" : "/login"),
                    new ChatAction("Find a Doctor", "/find-doctor")
            ));
            res.setSuggestions(List.of("Find a Cardiologist", "How do I view my bills?", "Show hospital locations"));
            return res;
        }

        // 7. Billing & Payment support
        if (containsAny(msg, "bill", "payment", "invoice", "pay", "fee", "charge", "receipt", "insurance")) {
            res.setIntent("BILLING_HELP");
            res.setReply(
                    "Here is how **Billing & Payments** work on MediCare:\n" +
                    "• **View Invoices**: Go to **Billing** in your Patient Portal to see itemized bills linked to your appointments.\n" +
                    "• **Instant Payment**: Pending bills can be paid directly from your Billing dashboard, and receipts update immediately to `PAID`.\n" +
                    "• **Support**: For insurance claims or billing corrections, contact our billing desk at **care@medicare.health** or **+91 1800 123 4567**."
            );
            res.setActions(List.of(
                    new ChatAction(username != null ? "Go to Billing" : "Sign In to Portal", username != null ? "/bills" : "/login"),
                    new ChatAction("Contact Billing Support", "/contact")
            ));
            res.setSuggestions(List.of("How do I access medical records?", "Book an appointment", "Show my upcoming appointments & bills"));
            return res;
        }

        // 8. Medical records & prescriptions
        if (containsAny(msg, "record", "prescription", "diagnosis", "report", "history", "lab")) {
            res.setIntent("MEDICAL_RECORDS_HELP");
            res.setReply(
                    "Your **Medical Records & Prescriptions** are securely stored in the Patient Portal:\n" +
                    "• Sign in and open **Medical Records** to view diagnoses, recorded symptoms, and doctor prescriptions.\n" +
                    "• All records are protected by role-based access control and JWT security."
            );
            res.setActions(List.of(
                    new ChatAction(username != null ? "View Medical Records" : "Sign In to Access", username != null ? "/medical-records" : "/login"),
                    new ChatAction("Help Center", "/help")
            ));
            res.setSuggestions(List.of("How do I reset my password?", "Find a Doctor", "Billing & Payments help"));
            return res;
        }

        // 9. Account, Login, OAuth, Password Reset
        if (containsAny(msg, "login", "sign in", "register", "account", "password", "forgot", "reset", "google", "oauth")) {
            res.setIntent("ACCOUNT_HELP");
            res.setReply(
                    "Need help with your MediCare account?\n" +
                    "• **New Patient**: Register with a username and password — your patient profile is created automatically.\n" +
                    "• **Google Sign-In**: Use **Continue with Google** on the login page for one-click access.\n" +
                    "• **Forgot Password**: Use the **Forgot Password** link on the login screen to receive a 15-minute secure reset link."
            );
            res.setActions(List.of(
                    new ChatAction("Sign In / Register", "/login"),
                    new ChatAction("Reset Password", "/forgot-password"),
                    new ChatAction("Help Center", "/help")
            ));
            res.setSuggestions(List.of("Find a Doctor", "How do I book an appointment?", "Contact Support"));
            return res;
        }

        // 10. Departments / Specialities overview
        if (containsAny(msg, "specialit", "department", "service", "treatment", "care")) {
            res.setIntent("SPECIALITIES");
            List<String> deptNames = departmentRepository.findByActiveTrue().stream()
                    .map(d -> d.getName())
                    .distinct()
                    .toList();
            String deptText = deptNames.isEmpty()
                    ? "Cardiology, Neurology, Oncology, Orthopaedics, Women & Child Care, and Gastroenterology"
                    : String.join(", ", deptNames);
            res.setReply("MediCare offers specialized clinical departments including: **" + deptText + "**.\n\nTell me a speciality or symptom (e.g., *heart*, *migraine*, *knee pain*, *stomach*) and I'll match you with the right doctors!");
            res.setDoctors(allDoctors.stream().limit(3).toList());
            res.setActions(List.of(
                    new ChatAction("Explore Specialities", "/specialities"),
                    new ChatAction("Explore Services", "/services")
            ));
            res.setSuggestions(List.of("Find a Cardiologist", "Find a Neurologist", "Show hospital locations"));
            return res;
        }

        // 11. Contact / Hours
        if (containsAny(msg, "contact", "phone", "email", "hour", "timing", "support", "help", "madad")) {
            res.setIntent("CONTACT_SUPPORT");
            res.setReply(
                    "You can reach **MediCare Support** anytime:\n" +
                    "• **24/7 Helpline**: `+91 1800 123 4567`\n" +
                    "• **Email**: `care@medicare.health`\n" +
                    "• **OPD Consultation Hours**: Mon–Sat, 9:00 AM – 6:00 PM (Emergency care open 24/7)."
            );
            res.setActions(List.of(
                    new ChatAction("Contact Us", "/contact"),
                    new ChatAction("Help & FAQs", "/help")
            ));
            res.setSuggestions(List.of("Show hospital locations", "Find a Doctor", "How do I book an appointment?"));
            return res;
        }

        // 12. Fallback intelligent guidance
        res.setIntent("GENERAL_SUPPORT");
        res.setReply(
                "I'm **MediCare CareAssist** and I'd love to help with that! You can ask me about:\n" +
                "• **Finding Doctors** by speciality or city (e.g., *\"Cardiologist in Bengaluru\"*)\n" +
                "• **Symptom Guidance** (e.g., *\"I have knee pain\"* or *\"recurring headache\"*)\n" +
                "• **Appointments, Billing & Medical Records** support\n" +
                "• **Hospital Locations & 24/7 Support**"
        );
        res.setActions(List.of(
                new ChatAction("Find a Doctor", "/find-doctor"),
                new ChatAction("View Hospitals", "/hospitals"),
                new ChatAction("Help Center", "/help")
        ));
        res.setSuggestions(getStarterSuggestions(username != null));
        return res;
    }

    private ChatResponse buildPersonalPortalSummary(String username, String msg, ChatResponse res) {
        res.setIntent("PORTAL_SUMMARY");
        List<AppointmentResponse> myAppts = appointmentService.getAppointmentsForPatient(username);
        List<BillResponse> myBills = billService.getMyBills(username);

        long upcoming = myAppts.stream()
                .filter(a -> a.getStatus() == AppointmentStatus.SCHEDULED || a.getStatus() == AppointmentStatus.CONFIRMED)
                .count();
        long pendingBills = myBills.stream()
                .filter(b -> b.getPaymentStatus() == PaymentStatus.PENDING)
                .count();
        BigDecimal pendingAmt = myBills.stream()
                .filter(b -> b.getPaymentStatus() == PaymentStatus.PENDING)
                .map(b -> b.getAmount() != null ? b.getAmount() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        StringBuilder sb = new StringBuilder();
        sb.append("Here is your live portal summary for **").append(username).append("**:\n");
        sb.append("• **Total Appointments**: ").append(myAppts.size())
                .append(" (**").append(upcoming).append("** upcoming)\n");
        sb.append("• **Pending Bills**: ").append(pendingBills)
                .append(" (Total due: **₹").append(pendingAmt).append("**)\n");

        myAppts.stream()
                .filter(a -> a.getStatus() == AppointmentStatus.SCHEDULED || a.getStatus() == AppointmentStatus.CONFIRMED)
                .findFirst()
                .ifPresent(next -> sb.append("\nNext visit: **").append(next.getDoctorName())
                        .append("** (").append(next.getSpecialization()).append(") on **")
                        .append(next.getAppointmentDate()).append("** at **")
                        .append(next.getAppointmentTime()).append("**."));

        res.setReply(sb.toString());
        res.setActions(List.of(
                new ChatAction("My Appointments", "/appointments"),
                new ChatAction("My Bills", "/bills"),
                new ChatAction("Medical Records", "/medical-records")
        ));
        res.setSuggestions(List.of("Book a new appointment", "Find a Doctor", "Show hospital locations"));
        return res;
    }

    private String matchSpeciality(String msg) {
        for (Map.Entry<String, String> entry : SYMPTOM_TO_SPECIALITY.entrySet()) {
            if (msg.contains(entry.getKey())) {
                return entry.getValue();
            }
        }
        return null;
    }

    private String matchLocation(String msg, List<PublicHospitalResponse> hospitals) {
        if (msg.contains("bangalore")) {
            return "Bengaluru";
        }
        if (msg.contains("delhi")) {
            return "Delhi";
        }
        for (PublicHospitalResponse h : hospitals) {
            if (h.getLocation() != null && msg.contains(h.getLocation().toLowerCase(Locale.ROOT))) {
                return h.getLocation();
            }
        }
        return null;
    }

    private List<PublicDoctorResponse> filterDoctors(
            List<PublicDoctorResponse> allDoctors,
            String msg,
            String matchedSpeciality,
            String matchedLocation) {

        return allDoctors.stream()
                .filter(doc -> {
                    boolean specMatch = matchedSpeciality == null
                            || (doc.getSpecialization() != null && doc.getSpecialization().toLowerCase(Locale.ROOT).contains(matchedSpeciality.toLowerCase(Locale.ROOT)))
                            || (doc.getDepartmentName() != null && doc.getDepartmentName().toLowerCase(Locale.ROOT).contains(matchedSpeciality.toLowerCase(Locale.ROOT)));

                    boolean locMatch = matchedLocation == null
                            || (doc.getLocation() != null && doc.getLocation().toLowerCase(Locale.ROOT).contains(matchedLocation.toLowerCase(Locale.ROOT)));

                    boolean nameMatch = doc.getName() != null && msg.contains(doc.getName().toLowerCase(Locale.ROOT).replace("dr. ", ""));

                    return (specMatch && locMatch) || nameMatch;
                })
                .toList();
    }

    private boolean containsAny(String text, String... keywords) {
        for (String kw : keywords) {
            if (text.contains(kw)) {
                return true;
            }
        }
        return false;
    }

    @SuppressWarnings("unchecked")
    private String tryExternalLlm(
            ChatRequest request,
            List<PublicDoctorResponse> doctors,
            List<PublicHospitalResponse> hospitals,
            String username) {
        try {
            StringBuilder context = new StringBuilder();
            context.append("You are MediCare CareAssist, a compassionate, concise AI healthcare support assistant for MediCare Hospital Management System. ");
            context.append("Never diagnose diseases; recommend appropriate specialists and advise emergency care for severe symptoms. ");
            context.append("Available Hospitals: ");
            hospitals.forEach(h -> context.append(h.getName()).append(" (").append(h.getLocation()).append(", ").append(h.getPhone()).append("); "));
            context.append("Available Doctors: ");
            doctors.forEach(d -> context.append(d.getName()).append(" - ").append(d.getSpecialization()).append(" at ").append(d.getHospitalName()).append("; "));
            if (username != null) {
                context.append("Current user is signed in as ").append(username).append(".");
            }

            List<Map<String, String>> messages = new ArrayList<>();
            messages.add(Map.of("role", "system", "content", context.toString()));
            if (request.getHistory() != null) {
                request.getHistory().stream()
                        .filter(h -> h.getRole() != null && h.getContent() != null)
                        .limit(6)
                        .forEach(h -> messages.add(Map.of(
                                "role", "assistant".equalsIgnoreCase(h.getRole()) ? "assistant" : "user",
                                "content", h.getContent()
                        )));
            }
            messages.add(Map.of("role", "user", "content", request.getMessage()));

            Map<String, Object> body = Map.of(
                    "model", aiModel,
                    "messages", messages,
                    "temperature", 0.4,
                    "max_tokens", 350
            );

            Map<String, Object> result = restClient.post()
                    .uri(aiBaseUrl + "/chat/completions")
                    .header("Authorization", "Bearer " + aiApiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(Map.class);

            if (result != null && result.get("choices") instanceof List<?> choices && !choices.isEmpty()) {
                Object first = choices.get(0);
                if (first instanceof Map<?, ?> choiceMap && choiceMap.get("message") instanceof Map<?, ?> msgMap) {
                    Object content = msgMap.get("content");
                    if (content != null) {
                        return content.toString().trim();
                    }
                }
            }
        } catch (Exception ignored) {
            // Fall back cleanly to built-in grounded intelligence
        }
        return null;
    }
}
