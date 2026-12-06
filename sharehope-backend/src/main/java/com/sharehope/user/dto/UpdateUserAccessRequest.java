package com.sharehope.user.dto;

import com.sharehope.role.model.AdminRole;
import com.sharehope.user.model.UserStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateUserAccessRequest(
        @NotNull AdminRole role,
        @NotNull UserStatus status
) {}
