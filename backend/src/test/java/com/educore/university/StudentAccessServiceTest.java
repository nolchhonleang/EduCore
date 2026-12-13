package com.educore.university;

import com.educore.common.exception.ForbiddenException;
import com.educore.identity.domain.Permission;
import com.educore.identity.domain.Role;
import com.educore.identity.domain.User;
import com.educore.identity.domain.UserStatus;
import com.educore.security.UserPrincipal;
import com.educore.university.domain.Student;
import com.educore.university.repository.StudentRepository;
import com.educore.university.service.StudentAccessService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class StudentAccessServiceTest {

    private final StudentRepository studentRepository = mock(StudentRepository.class);
    private final StudentAccessService service = new StudentAccessService(studentRepository);

    @AfterEach
    void clearSecurity() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void studentSelfCannotReadAnotherStudent() {
        UUID ownerId = UUID.randomUUID();
        UUID otherUserId = UUID.randomUUID();
        UUID studentId = UUID.randomUUID();

        authenticate(selfUser(otherUserId, "STUDENT_SELF"));

        Student student = studentOwnedBy(studentId, ownerId);
        when(studentRepository.findDetailedById(studentId)).thenReturn(Optional.of(student));

        assertThrows(ForbiddenException.class, () -> service.requireReadableStudent(studentId));
    }

    @Test
    void studentSelfCanReadOwnRecord() {
        UUID ownerId = UUID.randomUUID();
        UUID studentId = UUID.randomUUID();
        authenticate(selfUser(ownerId, "STUDENT_SELF"));

        Student student = studentOwnedBy(studentId, ownerId);
        when(studentRepository.findDetailedById(studentId)).thenReturn(Optional.of(student));

        assertDoesNotThrow(() -> service.requireReadableStudent(studentId));
    }

    @Test
    void staffWithStudentReadCanAccessAnyRecord() {
        UUID ownerId = UUID.randomUUID();
        UUID studentId = UUID.randomUUID();
        authenticate(selfUser(UUID.randomUUID(), "STUDENT_READ"));

        Student student = studentOwnedBy(studentId, ownerId);
        when(studentRepository.findDetailedById(studentId)).thenReturn(Optional.of(student));

        assertDoesNotThrow(() -> service.requireReadableStudent(studentId));
    }

    private UserPrincipal selfUser(UUID id, String permissionCode) {
        User user = new User();
        user.setId(id);
        user.setEmail(id + "@educore.local");
        user.setUsername("user");
        user.setPasswordHash("x");
        user.setFirstName("Test");
        user.setLastName("User");
        user.setStatus(UserStatus.ACTIVE);
        Permission permission = new Permission();
        permission.setCode(permissionCode);
        Role role = new Role();
        role.setCode("ROLE_X");
        role.setName("Role");
        role.setPermissions(Set.of(permission));
        user.setRoles(Set.of(role));
        return new UserPrincipal(user);
    }

    private Student studentOwnedBy(UUID studentId, UUID userId) {
        User owner = new User();
        owner.setId(userId);
        owner.setEmail("owner@educore.local");
        owner.setUsername("owner");
        owner.setPasswordHash("x");
        owner.setFirstName("Sara");
        owner.setLastName("Student");
        owner.setStatus(UserStatus.ACTIVE);
        Student student = new Student();
        student.setUser(owner);
        // id is generated; use reflection-free workaround via repository stub only needing getUser()
        try {
            var field = Student.class.getDeclaredField("id");
            field.setAccessible(true);
            field.set(student, studentId);
        } catch (Exception ignored) {
            // test still validates ownership through getUser()
        }
        return student;
    }

    private void authenticate(UserPrincipal principal) {
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities())
        );
    }
}
