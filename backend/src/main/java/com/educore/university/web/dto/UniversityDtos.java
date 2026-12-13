package com.educore.university.web.dto;

import com.educore.university.domain.AcademicProgram;
import com.educore.university.domain.Campus;
import com.educore.university.domain.Department;
import com.educore.university.domain.Faculty;
import com.educore.university.domain.Lecturer;
import com.educore.university.domain.Student;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public final class UniversityDtos {

    private UniversityDtos() {
    }

    public record CampusResponse(UUID id, String code, String name, String city, String country,
                                 boolean mainCampus, String status) {
        public static CampusResponse from(Campus c) {
            return new CampusResponse(c.getId(), c.getCode(), c.getName(), c.getCity(), c.getCountry(),
                    c.isMainCampus(), c.getStatus());
        }
    }

    public record FacultyResponse(UUID id, String code, String name, String description, String status,
                                  UUID campusId) {
        public static FacultyResponse from(Faculty f) {
            return new FacultyResponse(f.getId(), f.getCode(), f.getName(), f.getDescription(), f.getStatus(),
                    f.getCampus() != null ? f.getCampus().getId() : null);
        }
    }

    public record DepartmentResponse(UUID id, String code, String name, String description, String status,
                                     UUID facultyId, String facultyName) {
        public static DepartmentResponse from(Department d) {
            return new DepartmentResponse(d.getId(), d.getCode(), d.getName(), d.getDescription(), d.getStatus(),
                    d.getFaculty().getId(), d.getFaculty().getName());
        }
    }

    public record ProgramResponse(UUID id, String code, String name, String description, BigDecimal durationYears,
                                  int totalCredits, String status, UUID departmentId, String departmentName) {
        public static ProgramResponse from(AcademicProgram p) {
            return new ProgramResponse(p.getId(), p.getCode(), p.getName(), p.getDescription(),
                    p.getDurationYears(), p.getTotalCredits(), p.getStatus(),
                    p.getDepartment().getId(), p.getDepartment().getName());
        }
    }

    public record StudentSummaryResponse(
            UUID id,
            String studentNumber,
            String firstName,
            String lastName,
            String email,
            String status,
            String programName,
            String facultyName,
            LocalDate enrollmentDate
    ) {
        public static StudentSummaryResponse from(Student s) {
            return new StudentSummaryResponse(
                    s.getId(),
                    s.getStudentNumber(),
                    s.getUser().getFirstName(),
                    s.getUser().getLastName(),
                    s.getUser().getEmail(),
                    s.getStatus(),
                    s.getProgram() != null ? s.getProgram().getName() : null,
                    s.getFaculty() != null ? s.getFaculty().getName() : null,
                    s.getEnrollmentDate()
            );
        }
    }

    public record StudentDetailResponse(
            UUID id,
            String studentNumber,
            String firstName,
            String lastName,
            String email,
            String status,
            String programName,
            String departmentName,
            String facultyName,
            String campusName,
            LocalDate enrollmentDate,
            LocalDate expectedGraduation,
            LocalDate dateOfBirth,
            String gender,
            String nationality,
            String city,
            String country,
            String emergencyContactName,
            String emergencyContactPhone,
            String emergencyContactRelation,
            Instant createdAt
    ) {
        public static StudentDetailResponse from(Student s) {
            return new StudentDetailResponse(
                    s.getId(),
                    s.getStudentNumber(),
                    s.getUser().getFirstName(),
                    s.getUser().getLastName(),
                    s.getUser().getEmail(),
                    s.getStatus(),
                    s.getProgram() != null ? s.getProgram().getName() : null,
                    s.getDepartment() != null ? s.getDepartment().getName() : null,
                    s.getFaculty() != null ? s.getFaculty().getName() : null,
                    s.getCampus() != null ? s.getCampus().getName() : null,
                    s.getEnrollmentDate(),
                    s.getExpectedGraduation(),
                    s.getDateOfBirth(),
                    s.getGender(),
                    s.getNationality(),
                    s.getCity(),
                    s.getCountry(),
                    s.getEmergencyContactName(),
                    s.getEmergencyContactPhone(),
                    s.getEmergencyContactRelation(),
                    s.getCreatedAt()
            );
        }
    }

    public record LecturerResponse(
            UUID id,
            String title,
            String firstName,
            String lastName,
            String email,
            String specialization,
            String officeLocation,
            String departmentName,
            String status
    ) {
        public static LecturerResponse from(Lecturer l) {
            return new LecturerResponse(
                    l.getId(),
                    l.getTitle(),
                    l.getUser().getFirstName(),
                    l.getUser().getLastName(),
                    l.getUser().getEmail(),
                    l.getSpecialization(),
                    l.getOfficeLocation(),
                    l.getDepartment().getName(),
                    l.getStatus()
            );
        }
    }

    public record CreateStudentRequest(
            @NotBlank @Size(max = 100) String firstName,
            @NotBlank @Size(max = 100) String lastName,
            @NotBlank @Email String email,
            @Size(max = 32) String studentNumber,
            UUID programId,
            LocalDate enrollmentDate,
            @Size(max = 32) String gender,
            @Size(max = 100) String nationality,
            @Size(max = 100) String city,
            @Size(max = 100) String country,
            @Size(max = 120) String emergencyContactName,
            @Size(max = 64) String emergencyContactPhone,
            @Size(max = 64) String emergencyContactRelation
    ) {
    }

    public record UpdateStudentRequest(
            @Size(max = 32) String status,
            UUID programId,
            @Size(max = 100) String city,
            @Size(max = 100) String country,
            @Size(max = 120) String emergencyContactName,
            @Size(max = 64) String emergencyContactPhone,
            @Size(max = 64) String emergencyContactRelation
    ) {
    }
}
