package com.ajeet.hospital.controller;

import com.ajeet.hospital.dto.ChatRequest;
import com.ajeet.hospital.dto.ChatResponse;
import com.ajeet.hospital.service.AiChatService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/public/chat")
public class ChatController {

    private final AiChatService aiChatService;

    public ChatController(AiChatService aiChatService) {
        this.aiChatService = aiChatService;
    }

    @PostMapping
    public ChatResponse chat(
            @Valid @RequestBody ChatRequest request,
            Authentication authentication) {

        String username = authentication != null ? authentication.getName() : null;
        boolean isAdmin = authentication != null && authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));

        return aiChatService.reply(request, username, isAdmin);
    }

    @GetMapping("/suggestions")
    public List<String> suggestions(Authentication authentication) {
        return aiChatService.getStarterSuggestions(authentication != null);
    }
}
