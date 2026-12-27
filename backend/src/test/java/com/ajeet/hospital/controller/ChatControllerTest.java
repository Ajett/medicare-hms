package com.ajeet.hospital.controller;

import com.ajeet.hospital.dto.ChatAction;
import com.ajeet.hospital.dto.ChatRequest;
import com.ajeet.hospital.dto.ChatResponse;
import com.ajeet.hospital.dto.PublicDoctorResponse;
import com.ajeet.hospital.service.AiChatService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class ChatControllerTest {

    private MockMvc mockMvc;
    private AiChatService aiChatService;

    @BeforeEach
    void setUp() {
        aiChatService = mock(AiChatService.class);
        mockMvc = MockMvcBuilders
                .standaloneSetup(new ChatController(aiChatService))
                .build();
    }

    @Test
    void chat_shouldReturnGroundedAiResponse() throws Exception {
        PublicDoctorResponse doc = new PublicDoctorResponse();
        doc.setId(1L);
        doc.setName("Dr. Ananya Sharma");
        doc.setSpecialization("Cardiology");

        ChatResponse response = new ChatResponse();
        response.setReply("Here are our Cardiology specialists.");
        response.setIntent("DOCTOR_SEARCH");
        response.setDoctors(List.of(doc));
        response.setActions(List.of(new ChatAction("Find a Doctor", "/find-doctor")));
        response.setSuggestions(List.of("How do I book an appointment?"));
        response.setPoweredBy("MediCare CareAssist AI");

        when(aiChatService.reply(any(ChatRequest.class), isNull(), eq(false)))
                .thenReturn(response);

        mockMvc.perform(post("/api/public/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "message": "I need a cardiologist"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.intent").value("DOCTOR_SEARCH"))
                .andExpect(jsonPath("$.doctors[0].name").value("Dr. Ananya Sharma"))
                .andExpect(jsonPath("$.actions[0].path").value("/find-doctor"));
    }

    @Test
    void chat_shouldRejectBlankMessage() throws Exception {
        mockMvc.perform(post("/api/public/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "message": "   "
                                }
                                """))
                .andExpect(status().isBadRequest());
    }

    @Test
    void suggestions_shouldReturnStarterPrompts() throws Exception {
        when(aiChatService.getStarterSuggestions(false))
                .thenReturn(List.of("Find a Cardiologist", "Show MediCare hospital locations"));

        mockMvc.perform(get("/api/public/chat/suggestions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0]").value("Find a Cardiologist"));
    }
}
