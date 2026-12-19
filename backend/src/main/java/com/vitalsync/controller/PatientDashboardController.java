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
@RequestMapping("/api/doctor")
@RequiredArgsConstructor
public class DoctorDashboardController {

    private final UserRepository userRepository;

    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('DOCTOR')")
    public DashboardResponse getDoctorDashboard(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName())
            .orElseThrow(() -> new UsernameNotFoundException("Doctor user not found"));
        return new DashboardResponse(
            "Doctor Clinical Workspace",
            "Welcome back, Dr. " + user.getName(),
            "Authentication and role-guarded clinical routing are active. Scheduling and timelines arrive in Sprint 15.",
            UserResponse.from(user),
            Instant.now()
        );
    }
}
