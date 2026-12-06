package com.sharehope.user.repository;

import com.sharehope.user.model.User;
import com.sharehope.user.model.UserStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;
import java.util.Optional;
import java.util.UUID;
import java.util.List;

public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    Optional<User> findByInvitationTokenHash(String invitationTokenHash);

    Optional<User> findByPasswordResetTokenHash(String passwordResetTokenHash);

    List<User> findAllByStatus(UserStatus status);

    List<User> findAllByOrderByCreatedAtAsc();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select distinct user from User user join user.roles role where user.status = :status and role.name = :role")
    List<User> findByStatusAndRoleForUpdate(@Param("status") UserStatus status, @Param("role") String role);
}
