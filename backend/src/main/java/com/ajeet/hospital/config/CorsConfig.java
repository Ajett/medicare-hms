package com.ajeet.hospital.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Configuration
public class CorsConfig {

    @Value("${frontend.url:http://localhost:5173}")
    private String frontendUrl;

    @Value("${cors.allowed-origins:}")
    private String extraAllowedOrigins;

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration =
                new CorsConfiguration();

        // ============================================
        // ALLOWED FRONTEND ORIGINS
        // ============================================

        Set<String> origins = new LinkedHashSet<>(List.of(
                "http://localhost",
                "http://localhost:80",
                "http://localhost:5173",
                "http://localhost:5174",
                "http://localhost:5175",
                "https://hospital-management-frontend-hruo.onrender.com"
        ));

        if (frontendUrl != null && !frontendUrl.isBlank()) {
            origins.add(frontendUrl.trim().replaceAll("/$", ""));
        }

        if (extraAllowedOrigins != null && !extraAllowedOrigins.isBlank()) {
            Arrays.stream(extraAllowedOrigins.split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .map(s -> s.replaceAll("/$", ""))
                    .forEach(origins::add);
        }

        configuration.setAllowedOrigins(new ArrayList<>(origins));


        // ============================================
        // ALLOWED HTTP METHODS
        // ============================================

        configuration.setAllowedMethods(List.of(
                "GET",
                "POST",
                "PUT",
                "PATCH",
                "DELETE",
                "OPTIONS"
        ));


        // ============================================
        // ALLOWED HEADERS
        // ============================================

        configuration.setAllowedHeaders(List.of("*"));


        // ============================================
        // CREDENTIALS
        // ============================================

        configuration.setAllowCredentials(true);


        // ============================================
        // REGISTER CORS CONFIGURATION
        // ============================================

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration(
                "/**",
                configuration
        );

        return source;
    }
}