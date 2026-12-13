package com.educore.admissions.web.dto;

import com.educore.admissions.domain.AdmissionApplication;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public final class AdmissionDtos {

    private AdmissionDtos() {
    }

    public record AdmissionSummary(
            UUID id,
            String applicationNumber,
            String firstName,
            String lastName,
            String email,
            String phone,
            String status,
            String programName,
            String facultyName,
            String intakeTerm,
            Instant submittedAt
    ) {
        public static AdmissionSummary from(AdmissionApplication a) {
            return new AdmissionSummary(
                    a.getId(),
                    a.getApplicationNumber(),
                    a.getFirstName(),
                    a.getLastName(),
                    a.getEmail(),
                    a.getPhone(),
                    a.getStatus(),
                    a.getProgram() != null ? a.getProgram().getName() : null,
                    a.getFaculty() != null ? a.getFaculty().getName() : null,
                    a.getIntakeTerm(),
                    a.getSubmittedAt()
            );
        }
    }

    public record AdmissionDetail(
            UUID id,
            String applicationNumber,
            String firstName,
            String lastName,
            String email,
            String phone,
            String status,
            UUID programId,
            String programName,
            UUID facultyId,
            String facultyName,
            String intakeTerm,
            String notes,
            String decisionReason,
            UUID reviewedBy,
            Instant reviewedAt,
            Instant submittedAt
    ) {
        public static AdmissionDetail from(AdmissionApplication a) {
            return new AdmissionDetail(
                    a.getId(),
                    a.getApplicationNumber(),
                    a.getFirstName(),
                    a.getLastName(),
                    a.getEmail(),
                    a.getPhone(),
                    a.getStatus(),
                    a.getProgram() != null ? a.getProgram().getId() : null,
                    a.getProgram() != null ? a.getProgram().getName() : null,
                    a.getFaculty() != null ? a.getFaculty().getId() : null,
                    a.getFaculty() != null ? a.getFaculty().getName() : null,
                    a.getIntakeTerm(),
                    a.getNotes(),
                    a.getDecisionReason(),
                    a.getReviewedBy(),
                    a.getReviewedAt(),
                    a.getSubmittedAt()
            );
        }
    }

    public record CreateAdmissionRequest(
            @NotBlank @Size(max = 100) String firstName,
            @NotBlank @Size(max = 100) String lastName,
            @NotBlank @Email String email,
            @Size(max = 64) String phone,
            UUID programId,
            UUID facultyId,
            @Size(max = 64) String intakeTerm,
            @Size(max = 2000) String notes
    ) {
    }

    public record DecideAdmissionRequest(
            @NotBlank String status,
            @Size(max = 2000) String decisionReason
    ) {
    }

    public record AdmissionStats(
            long total,
            long pending,
            long underReview,
            long approved,
            long rejected
    ) {
    }
}
