package com.sharehope.user.dto;

import com.sharehope.user.model.UserStatus;
import java.time.OffsetDateTime;
import java.util.UUID;

public record AdminUserResponse(
        UUID id,
        String firstName,
        String lastName,
        String email,
        String role,
        UserStatus status,
        OffsetDateTime invitedAt,
        OffsetDateTime activatedAt,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt,
        boolean currentUser,
        boolean protectedOwner
) {}
