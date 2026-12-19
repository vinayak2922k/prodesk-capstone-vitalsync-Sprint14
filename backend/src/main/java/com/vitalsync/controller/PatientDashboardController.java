package com.vitalsync.controller;

import com.vitalsync.dto.DashboardResponse;
import com.vitalsync.dto.UserResponse;
import com.vitalsync.model.User;
import com.vitalsync.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;

@RestController
@RequestMapping("/api/patient")
@RequiredArgsConstructor
public class PatientDashboardController {

    private final UserRepository userRepository;

    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('PATIENT')")
    public DashboardResponse getPatientDashboard(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName())
            .orElseThrow(() -> new UsernameNotFoundException("Patient user not found"));
        return new DashboardResponse(
            "Patient Health Portal",
            "Good day, " + user.getName(),
            "Your VitalSync session is verified. Appointments and prescription summaries arrive in Sprint 15.",
            UserResponse.from(user),
            Instant.now()
        );
    }
}
