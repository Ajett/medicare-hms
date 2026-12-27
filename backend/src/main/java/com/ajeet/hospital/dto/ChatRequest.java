package com.ajeet.hospital.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class ChatRequest {

    @NotBlank(message = "Message is required")
    @Size(max = 1000, message = "Message cannot exceed 1000 characters")
    private String message;

    private List<ChatHistoryItem> history;

    private String currentPage;

    @Getter
    @Setter
    public static class ChatHistoryItem {
        private String role;
        private String content;
    }
}
