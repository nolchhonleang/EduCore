package com.educore.identity.repository;

import com.educore.identity.domain.User;
import com.educore.identity.domain.UserStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmailIgnoreCase(String email);

    Optional<User> findByUsernameIgnoreCase(String username);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByUsernameIgnoreCase(String username);

    long countByStatus(UserStatus status);

    @Query("""
            select u from User u
            left join fetch u.roles r
            left join fetch r.permissions
            where lower(u.email) = lower(:email)
            """)
    Optional<User> findByEmailWithRoles(@Param("email") String email);

    @Query("""
            select u from User u
            left join fetch u.roles r
            left join fetch r.permissions
            where u.id = :id
            """)
    Optional<User> findByIdWithRoles(@Param("id") UUID id);
}
