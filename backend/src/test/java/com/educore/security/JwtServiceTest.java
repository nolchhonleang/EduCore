package com.educore.security;

import com.educore.config.EducoreProperties;
import com.educore.identity.domain.Permission;
import com.educore.identity.domain.Role;
import com.educore.identity.domain.User;
import com.educore.identity.domain.UserStatus;
import com.educore.security.jwt.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Set;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class JwtServiceTest {

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        EducoreProperties properties = new EducoreProperties();
        properties.getSecurity().getJwt().setSecret("EduCoreDevSecretKeyMustBeAtLeast256BitsLongForHS256Algorithm!!");
        properties.getSecurity().getJwt().setAccessTokenMinutes(15);
        jwtService = new JwtService(properties);
    }

    @Test
    void generatesAndValidatesAccessToken() {
        User user = new User();
        user.setId(UUID.randomUUID());
        user.setEmail("admin@educore.local");
        user.setUsername("admin");
        user.setPasswordHash("hash");
        user.setFirstName("System");
        user.setLastName("Administrator");
        user.setDisplayName("System Administrator");
        user.setStatus(UserStatus.ACTIVE);

        Permission permission = new Permission();
        permission.setCode("SYSTEM_CONFIG");
        Role role = new Role();
        role.setCode("SUPER_ADMIN");
        role.setName("Super Administrator");
        role.setPermissions(Set.of(permission));
        user.setRoles(Set.of(role));

        UserPrincipal principal = new UserPrincipal(user);
        String token = jwtService.generateAccessToken(principal);

        assertTrue(jwtService.isValid(token));
        assertEquals(user.getId(), jwtService.extractUserId(token));
        assertTrue(jwtService.extractRoles(token).contains("SUPER_ADMIN"));
    }
}
