package com.vitalsync.service;

import com.vitalsync.dto.AuthResponse;
import com.vitalsync.dto.LoginRequest;
import com.vitalsync.dto.RegisterRequest;
import com.vitalsync.dto.UserResponse;
import com.vitalsync.exception.DuplicateEmailException;
import com.vitalsync.exception.InvalidCredentialsException;
import com.vitalsync.model.User;
import com.vitalsync.repository.UserRepository;
import com.vitalsync.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new DuplicateEmailException("An account with this email already exists");
        }

        // Always salt and hash password with BCrypt before persisting.
        User user = User.builder()
            .name(request.name().trim())
            .email(normalizedEmail)
            .password(passwordEncoder.encode(request.password()))
            .role(request.role())
            .build();

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(saved.getEmail(), saved.getRole());
        return new AuthResponse(token, UserResponse.from(saved));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        User user = userRepository.findByEmail(normalizedEmail)
            .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new InvalidCredentialsException("Invalid email or password");
        }

        String token = jwtService.generateToken(user.getEmail(), user.getRole());
        return new AuthResponse(token, UserResponse.from(user));
    }
}
