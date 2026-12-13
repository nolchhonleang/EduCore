package com.educore.university.service;

import com.educore.common.exception.ForbiddenException;
import com.educore.common.exception.ResourceNotFoundException;
import com.educore.security.SecurityUtils;
import com.educore.security.UserPrincipal;
import com.educore.university.domain.Student;
import com.educore.university.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class StudentAccessService {

    private final StudentRepository studentRepository;

    public StudentAccessService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    @Transactional(readOnly = true)
    public Student requireReadableStudent(UUID studentId) {
        Student student = studentRepository.findDetailedById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
        assertCanRead(student);
        return student;
    }

    @Transactional(readOnly = true)
    public Student requireCurrentStudentProfile() {
        UserPrincipal principal = SecurityUtils.requireCurrentUser();
        Student student = studentRepository.findByUserId(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));
        return studentRepository.findDetailedById(student.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));
    }

    public void assertCanRead(Student student) {
        UserPrincipal principal = SecurityUtils.requireCurrentUser();
        if (principal.getPermissions().contains("STUDENT_READ")
                || principal.getPermissions().contains("STUDENT_WRITE")
                || principal.getPermissions().contains("SYSTEM_CONFIG")) {
            return;
        }
        if (principal.getPermissions().contains("STUDENT_SELF")
                && student.getUser().getId().equals(principal.getId())) {
            return;
        }
        throw new ForbiddenException("You are not allowed to view this student record");
    }
}
