package com.vitalsync.dto;

import com.vitalsync.model.Role;
import com.vitalsync.model.User;

public record UserResponse(
    Long id,
    String name,
    String email,
    Role role
) {
    public static UserResponse from(User user) {
        return new UserResponse(
            user.getId(),
            user.getName(),
            user.getEmail(),
            user.getRole()
        );
    }
}
