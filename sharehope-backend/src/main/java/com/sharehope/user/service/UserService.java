package com.sharehope.user.service;

import com.sharehope.exception.ResourceAlreadyExistsException;
import com.sharehope.exception.ResourceNotFoundException;
import com.sharehope.role.model.Role;
import com.sharehope.role.model.AdminRole;
import com.sharehope.role.repository.RoleRepository;
import com.sharehope.user.dto.AdminUserResponse;
import com.sharehope.user.dto.InviteUserRequest;
import com.sharehope.user.dto.UpdateUserAccessRequest;
import com.sharehope.user.model.User;
import com.sharehope.user.model.UserStatus;
import com.sharehope.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.sharehope.notification.NotificationService;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.util.Base64;
import java.util.HashSet;
import java.util.HexFormat;
import java.util.List;
import java.util.UUID;

@Service
public class UserService {

    private static final int TOKEN_BYTES = 32;
    private static final long INVITATION_EXPIRATION_HOURS = 48;

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final NotificationService notifications;

    private final SecureRandom secureRandom = new SecureRandom();

    public UserService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            NotificationService notifications
    ) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.notifications = notifications;
    }

    @Transactional
    public InviteUserResult inviteUser(
            InviteUserRequest request,
            User invitedBy
    ) {

        String normalizedEmail =
                request.email().trim().toLowerCase();

        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ResourceAlreadyExistsException(
                    "A user with this email already exists."
            );
        }

        Role role = roleRepository
                .findByName(request.role().name())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Role not found: " + request.role().name()
                        )
                );

        String rawToken = generateSecureToken();
        String tokenHash = hashToken(rawToken);

        OffsetDateTime now = OffsetDateTime.now();

        User user = User.builder()
                .firstName(request.firstName().trim())
                .lastName(request.lastName().trim())
                .email(normalizedEmail)
                .passwordHash(null)
                .status(UserStatus.INVITED)
                .invitationTokenHash(tokenHash)
                .invitationExpiresAt(
                        now.plusHours(INVITATION_EXPIRATION_HOURS)
                )
                .invitedAt(now)
                .invitedBy(invitedBy)
                .createdAt(now)
                .updatedAt(now)
                .roles(new HashSet<>())
                .build();

        user.getRoles().add(role);

        User savedUser = userRepository.save(user);
        boolean emailSent = notifications.sendAdminInvitation(savedUser, rawToken);

        return new InviteUserResult(
                savedUser,
                rawToken,
                emailSent
        );
    }

    @Transactional
    public boolean resendInvitation(UUID userId) {
        User user = userRepository.findById(userId)
                .filter(candidate -> candidate.getStatus() == UserStatus.INVITED)
                .orElseThrow(() -> new ResourceNotFoundException("Pending invitation not found."));
        String rawToken = generateSecureToken();
        OffsetDateTime now = OffsetDateTime.now();
        user.setInvitationTokenHash(hashToken(rawToken));
        user.setInvitationExpiresAt(now.plusHours(INVITATION_EXPIRATION_HOURS));
        user.setInvitedAt(now);
        user.setUpdatedAt(now);
        userRepository.save(user);
        return notifications.sendAdminInvitation(user, rawToken);
    }

    @Transactional(readOnly = true)
    public List<AdminUserResponse> listUsers(UUID currentUserId) {
        return userRepository.findAllByOrderByCreatedAtAsc().stream()
                .map(user -> response(user, currentUserId))
                .toList();
    }

    @Transactional
    public AdminUserResponse updateAccess(UUID userId, UpdateUserAccessRequest request, UUID currentUserId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Administrator not found."));
        String currentRole = roleName(user);
        boolean accessChanged = !currentRole.equals(request.role().name()) || user.getStatus() != request.status();

        if (userId.equals(currentUserId) && accessChanged) {
            throw new IllegalArgumentException("You cannot change your own administrator access.");
        }
        if (Boolean.TRUE.equals(user.getProtectedOwner())
                && (request.status() != UserStatus.ACTIVE || request.role() != AdminRole.SUPER_ADMIN)) {
            throw new IllegalArgumentException("The ShareHope owner cannot be demoted or suspended.");
        }
        if (user.getStatus() == UserStatus.INVITED && request.status() != UserStatus.INVITED) {
            throw new IllegalArgumentException("Pending invitations must be accepted or resent before their status can change.");
        }
        if (user.getStatus() != UserStatus.INVITED && request.status() == UserStatus.INVITED) {
            throw new IllegalArgumentException("An existing administrator cannot be returned to invited status.");
        }
        if (user.getStatus() == UserStatus.ACTIVE
                && AdminRole.SUPER_ADMIN.name().equals(currentRole)
                && (request.status() != UserStatus.ACTIVE || request.role() != AdminRole.SUPER_ADMIN)) {
            List<User> activeOwners = userRepository.findByStatusAndRoleForUpdate(
                    UserStatus.ACTIVE,
                    AdminRole.SUPER_ADMIN.name()
            );
            if (activeOwners.size() <= 1) {
                throw new IllegalArgumentException("The final active Super Administrator cannot be demoted or suspended.");
            }
        }

        if (!currentRole.equals(request.role().name())) {
            Role role = roleRepository.findByName(request.role().name())
                    .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + request.role().name()));
            user.getRoles().clear();
            user.getRoles().add(role);
        }
        if (user.getStatus() != request.status()) user.setStatus(request.status());
        if (accessChanged) user.setSessionVersion(user.getSessionVersion() + 1);
        user.setUpdatedAt(OffsetDateTime.now());
        return response(userRepository.save(user), currentUserId);
    }

    private AdminUserResponse response(User user, UUID currentUserId) {
        return new AdminUserResponse(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                roleName(user),
                user.getStatus(),
                user.getInvitedAt(),
                user.getActivatedAt(),
                user.getCreatedAt(),
                user.getUpdatedAt(),
                user.getId().equals(currentUserId),
                Boolean.TRUE.equals(user.getProtectedOwner())
        );
    }

    private String roleName(User user) {
        return user.getRoles().stream()
                .findFirst()
                .map(Role::getName)
                .orElseThrow(() -> new IllegalStateException("Administrator does not have an assigned role."));
    }

    private String generateSecureToken() {

        byte[] tokenBytes = new byte[TOKEN_BYTES];

        secureRandom.nextBytes(tokenBytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(tokenBytes);
    }

    private String hashToken(String rawToken) {

        try {
            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    rawToken.getBytes(StandardCharsets.UTF_8)
            );

            return HexFormat.of().formatHex(hash);

        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(
                    "SHA-256 is not available",
                    e
            );
        }
    }
}
