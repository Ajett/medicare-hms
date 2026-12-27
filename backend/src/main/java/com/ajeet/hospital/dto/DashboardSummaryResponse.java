package com.ajeet.hospital.dto;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
public class DashboardSummaryResponse {

    private String role;
    private long totalAppointments;
    private long upcomingAppointments;
    private long completedAppointments;
    private long cancelledAppointments;

    private long pendingBillsCount;
    private BigDecimal pendingBillsAmount = BigDecimal.ZERO;
    private BigDecimal totalPaidAmount = BigDecimal.ZERO;
    private long medicalRecordsCount;

    // Admin metrics
    private long totalPatients;
    private long totalDoctors;
    private long totalHospitals;
    private long totalDepartments;

    private List<AppointmentResponse> recentAppointments;
}
