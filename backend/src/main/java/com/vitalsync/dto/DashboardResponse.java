package com.vitalsync.dto;

import java.time.Instant;

public record DashboardResponse(
    String portal,
    String greeting,
    String statusNote,
    UserResponse user,
    Instant serverTime
) {}
