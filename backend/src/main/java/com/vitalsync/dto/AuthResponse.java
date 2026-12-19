package com.vitalsync.dto;

public record AuthResponse(
    String token,
    UserResponse user
) {}
