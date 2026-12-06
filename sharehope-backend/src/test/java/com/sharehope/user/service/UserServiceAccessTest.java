package com.sharehope.user.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.sharehope.notification.NotificationService;
import com.sharehope.role.model.AdminRole;
import com.sharehope.role.model.Role;
import com.sharehope.role.repository.RoleRepository;
import com.sharehope.user.dto.UpdateUserAccessRequest;
import com.sharehope.user.model.User;
import com.sharehope.user.model.UserStatus;
import com.sharehope.user.repository.UserRepository;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class UserServiceAccessTest {

    private UserRepository users;
    private RoleRepository roles;
    private UserService service;

    @BeforeEach
    void setUp() {
        users = mock(UserRepository.class);
        roles = mock(RoleRepository.class);
        service = new UserService(users, roles, mock(NotificationService.class));
        when(users.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
    }

    @Test
    void listUsersReturnsAccessDetailsAndIdentifiesCurrentUser() {
        User owner = user(AdminRole.SUPER_ADMIN, UserStatus.ACTIVE);
        when(users.findAllByOrderByCreatedAtAsc()).thenReturn(List.of(owner));

        var result = service.listUsers(owner.getId());

        assertThat(result).singleElement().satisfies(value -> {
            assertThat(value.email()).isEqualTo(owner.getEmail());
            assertThat(value.role()).isEqualTo("SUPER_ADMIN");
            assertThat(value.status()).isEqualTo(UserStatus.ACTIVE);
            assertThat(value.currentUser()).isTrue();
            assertThat(value.protectedOwner()).isFalse();
        });
    }

    @Test
    void updateAccessChangesRoleAndRevokesExistingSessions() {
        User editor = user(AdminRole.CONTENT_EDITOR, UserStatus.ACTIVE);
        Role ownerRole = role(AdminRole.SUPER_ADMIN);
        when(users.findById(editor.getId())).thenReturn(Optional.of(editor));
        when(roles.findByName("SUPER_ADMIN")).thenReturn(Optional.of(ownerRole));

        var result = service.updateAccess(
                editor.getId(),
                new UpdateUserAccessRequest(AdminRole.SUPER_ADMIN, UserStatus.ACTIVE),
                UUID.randomUUID()
        );

        assertThat(result.role()).isEqualTo("SUPER_ADMIN");
        assertThat(editor.getSessionVersion()).isEqualTo(1);
        verify(users).save(editor);
    }

    @Test
    void updateAccessRejectsChangesToCurrentUsersOwnAccess() {
        User owner = user(AdminRole.SUPER_ADMIN, UserStatus.ACTIVE);
        when(users.findById(owner.getId())).thenReturn(Optional.of(owner));

        assertThatThrownBy(() -> service.updateAccess(
                owner.getId(),
                new UpdateUserAccessRequest(AdminRole.CONTENT_EDITOR, UserStatus.ACTIVE),
                owner.getId()
        )).isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("own administrator access");
    }

    @Test
    void updateAccessProtectsFinalActiveSuperAdministrator() {
        User owner = user(AdminRole.SUPER_ADMIN, UserStatus.ACTIVE);
        when(users.findById(owner.getId())).thenReturn(Optional.of(owner));
        when(users.findByStatusAndRoleForUpdate(UserStatus.ACTIVE, "SUPER_ADMIN"))
                .thenReturn(List.of(owner));

        assertThatThrownBy(() -> service.updateAccess(
                owner.getId(),
                new UpdateUserAccessRequest(AdminRole.SUPER_ADMIN, UserStatus.DISABLED),
                UUID.randomUUID()
        )).isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("final active Super Administrator");
    }

    @Test
    void updateAccessNeverAllowsProtectedOwnerToBeDemotedOrSuspended() {
        User owner = user(AdminRole.SUPER_ADMIN, UserStatus.ACTIVE);
        owner.setProtectedOwner(true);
        when(users.findById(owner.getId())).thenReturn(Optional.of(owner));

        assertThatThrownBy(() -> service.updateAccess(
                owner.getId(),
                new UpdateUserAccessRequest(AdminRole.SUPER_ADMIN, UserStatus.DISABLED),
                UUID.randomUUID()
        )).isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("owner cannot be demoted or suspended");

        assertThatThrownBy(() -> service.updateAccess(
                owner.getId(),
                new UpdateUserAccessRequest(AdminRole.CONTENT_EDITOR, UserStatus.ACTIVE),
                UUID.randomUUID()
        )).isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("owner cannot be demoted or suspended");
    }

    private static User user(AdminRole role, UserStatus status) {
        OffsetDateTime now = OffsetDateTime.now();
        HashSet<Role> assignedRoles = new HashSet<>();
        assignedRoles.add(role(role));
        return User.builder()
                .id(UUID.randomUUID())
                .firstName("ShareHope")
                .lastName("Administrator")
                .email(UUID.randomUUID() + "@sharehope.org")
                .status(status)
                .sessionVersion(0)
                .createdAt(now)
                .updatedAt(now)
                .roles(assignedRoles)
                .build();
    }

    private static Role role(AdminRole role) {
        LocalDateTime now = LocalDateTime.now();
        return Role.builder()
                .id(UUID.randomUUID())
                .name(role.name())
                .description(role.name())
                .createdAt(now)
                .updatedAt(now)
                .build();
    }
}
