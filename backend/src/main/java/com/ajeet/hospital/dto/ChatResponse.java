package com.ajeet.hospital.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.util.List;

@Getter
@Setter
public class ChatResponse {
    private String reply;
    private String intent;
    private List<PublicDoctorResponse> doctors;
    private List<PublicHospitalResponse> hospitals;
    private List<ChatAction> actions;
    private List<String> suggestions;
    private String poweredBy;
    private Instant timestamp = Instant.now();
}
