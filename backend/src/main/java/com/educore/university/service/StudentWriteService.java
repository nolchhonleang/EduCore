package com.educore.university.service;

import com.educore.audit.AuditService;
import com.educore.common.exception.ApiException;
import com.educore.common.exception.ConflictException;
import com.educore.common.exception.ResourceNotFoundException;
import com.educore.config.DemoPasswordInitializer;
import com.educore.identity.domain.User;
import com.educore.identity.domain.UserStatus;
import com.educore.identity.repository.RoleRepository;
import com.educore.identity.repository.UserRepository;
import com.educore.university.domain.AcademicProgram;
import com.educore.university.domain.Student;
import com.educore.university.repository.AcademicProgramRepository;
import com.educore.university.repository.CampusRepository;
import com.educore.university.repository.StudentRepository;
import com.educore.university.web.dto.UniversityDtos.CreateStudentRequest;
import com.educore.university.web.dto.UniversityDtos.StudentDetailResponse;
import com.educore.university.web.dto.UniversityDtos.UpdateStudentRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class StudentWriteService {

    private static final Set<String> STATUSES = Set.of("ACTIVE", "INACTIVE", "SUSPENDED", "GRADUATED", "WITHDRAWN");

    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final AcademicProgramRepository programRepository;
    private final CampusRepository campusRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditService auditService;
    private final StudentAccessService studentAccessService;

    public StudentWriteService(
            StudentRepository studentRepository,
            UserRepository userRepository,
            RoleRepository roleRepository,
            AcademicProgramRepository programRepository,
            CampusRepository campusRepository,
            PasswordEncoder passwordEncoder,
            AuditService auditService,
            StudentAccessService studentAccessService
    ) {
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.programRepository = programRepository;
        this.campusRepository = campusRepository;
        this.passwordEncoder = passwordEncoder;
        this.auditService = auditService;
        this.studentAccessService = studentAccessService;
    }

    @Transactional
    public StudentDetailResponse create(CreateStudentRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("A user with this email already exists");
        }

        String studentNumber = request.studentNumber() == null || request.studentNumber().isBlank()
                ? nextStudentNumber()
                : request.studentNumber().trim().toUpperCase(Locale.ROOT);
        if (studentRepository.findByStudentNumber(studentNumber).isPresent()) {
            throw new ConflictException("Student number already exists");
        }

        var role = roleRepository.findByCode("STUDENT")
                .orElseThrow(() -> new ResourceNotFoundException("STUDENT role missing"));

        User user = new User();
        user.setEmail(email);
        user.setUsername(email.split("@")[0] + "-" + System.currentTimeMillis() % 100000);
        user.setPasswordHash(passwordEncoder.encode(DemoPasswordInitializer.DEMO_PASSWORD));
        user.setFirstName(request.firstName().trim());
        user.setLastName(request.lastName().trim());
        user.setDisplayName(request.firstName().trim() + " " + request.lastName().trim());
        user.setStatus(UserStatus.ACTIVE);
        user.setMustChangePassword(true);
        user.setEmailVerified(true);
        user.setRoles(new HashSet<>(Set.of(role)));
        userRepository.save(user);

        Student student = new Student();
        student.setUser(user);
        student.setStudentNumber(studentNumber);
        student.setStatus("ACTIVE");
        student.setEnrollmentDate(request.enrollmentDate() != null ? request.enrollmentDate() : LocalDate.now());
        student.setEmergencyContactName(request.emergencyContactName());
        student.setEmergencyContactPhone(request.emergencyContactPhone());
        student.setEmergencyContactRelation(request.emergencyContactRelation());
        student.setCity(request.city());
        student.setCountry(request.country());
        student.setNationality(request.nationality());
        student.setGender(request.gender());

        if (request.programId() != null) {
            AcademicProgram program = programRepository.findById(request.programId())
                    .orElseThrow(() -> new ResourceNotFoundException("Program not found"));
            student.setProgram(program);
            student.setDepartment(program.getDepartment());
            student.setFaculty(program.getDepartment().getFaculty());
            if (program.getDepartment().getFaculty().getCampus() != null) {
                student.setCampus(program.getDepartment().getFaculty().getCampus());
            }
        }
        if (student.getCampus() == null) {
            campusRepository.findAll().stream().findFirst().ifPresent(student::setCampus);
        }

        Student saved = studentRepository.save(student);
        auditService.record(
                "STUDENT_CREATE",
                "STUDENT",
                saved.getId().toString(),
                "SUCCESS",
                "Created student " + saved.getStudentNumber(),
                null,
                Map.of("email", email, "studentNumber", studentNumber)
        );
        return StudentDetailResponse.from(studentAccessService.requireReadableStudent(saved.getId()));
    }

    @Transactional
    public StudentDetailResponse update(UUID id, UpdateStudentRequest request) {
        Student student = studentRepository.findDetailedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        Map<String, Object> before = Map.of(
                "status", student.getStatus(),
                "emergencyContactName", nullToEmpty(student.getEmergencyContactName())
        );

        if (request.status() != null && !request.status().isBlank()) {
            String status = request.status().trim().toUpperCase(Locale.ROOT);
            if (!STATUSES.contains(status)) {
                throw new ApiException("Invalid student status", HttpStatus.BAD_REQUEST);
            }
            student.setStatus(status);
        }
        if (request.emergencyContactName() != null) {
            student.setEmergencyContactName(request.emergencyContactName());
        }
        if (request.emergencyContactPhone() != null) {
            student.setEmergencyContactPhone(request.emergencyContactPhone());
        }
        if (request.emergencyContactRelation() != null) {
            student.setEmergencyContactRelation(request.emergencyContactRelation());
        }
        if (request.city() != null) {
            student.setCity(request.city());
        }
        if (request.country() != null) {
            student.setCountry(request.country());
        }
        if (request.programId() != null) {
            AcademicProgram program = programRepository.findById(request.programId())
                    .orElseThrow(() -> new ResourceNotFoundException("Program not found"));
            student.setProgram(program);
            student.setDepartment(program.getDepartment());
            student.setFaculty(program.getDepartment().getFaculty());
        }

        studentRepository.save(student);
        auditService.record(
                "STUDENT_UPDATE",
                "STUDENT",
                student.getId().toString(),
                "SUCCESS",
                "Updated student " + student.getStudentNumber(),
                before,
                Map.of(
                        "status", student.getStatus(),
                        "emergencyContactName", nullToEmpty(student.getEmergencyContactName())
                )
        );
        return StudentDetailResponse.from(studentAccessService.requireReadableStudent(id));
    }

    private String nextStudentNumber() {
        long year = LocalDate.now().getYear();
        long seq = studentRepository.count() + 1;
        return "STU-" + year + "-" + String.format("%04d", seq);
    }

    private static String nullToEmpty(String value) {
        return value == null ? "" : value;
    }
}
