package com.educore.admissions.service;

import com.educore.admissions.domain.AdmissionApplication;
import com.educore.admissions.repository.AdmissionApplicationRepository;
import com.educore.admissions.web.dto.AdmissionDtos.AdmissionDetail;
import com.educore.admissions.web.dto.AdmissionDtos.AdmissionStats;
import com.educore.admissions.web.dto.AdmissionDtos.AdmissionSummary;
import com.educore.admissions.web.dto.AdmissionDtos.CreateAdmissionRequest;
import com.educore.admissions.web.dto.AdmissionDtos.DecideAdmissionRequest;
import com.educore.audit.AuditService;
import com.educore.common.api.PageResponse;
import com.educore.common.exception.ApiException;
import com.educore.common.exception.ResourceNotFoundException;
import com.educore.security.SecurityUtils;
import com.educore.university.repository.AcademicProgramRepository;
import com.educore.university.repository.FacultyRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class AdmissionService {

    private static final Set<String> DECISION_STATUSES = Set.of("UNDER_REVIEW", "APPROVED", "REJECTED", "WITHDRAWN", "PENDING");

    private final AdmissionApplicationRepository admissionRepository;
    private final AcademicProgramRepository programRepository;
    private final FacultyRepository facultyRepository;
    private final AuditService auditService;

    public AdmissionService(
            AdmissionApplicationRepository admissionRepository,
            AcademicProgramRepository programRepository,
            FacultyRepository facultyRepository,
            AuditService auditService
    ) {
        this.admissionRepository = admissionRepository;
        this.programRepository = programRepository;
        this.facultyRepository = facultyRepository;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public PageResponse<AdmissionSummary> list(String q, String status, Pageable pageable) {
        String query = q == null ? "" : q.trim();
        String statusFilter = status == null || "all".equalsIgnoreCase(status) ? "" : status.trim().toUpperCase();
        return PageResponse.from(admissionRepository.search(query, statusFilter, pageable).map(AdmissionSummary::from));
    }

    @Transactional(readOnly = true)
    public AdmissionDetail get(UUID id) {
        return AdmissionDetail.from(require(id));
    }

    @Transactional(readOnly = true)
    public AdmissionStats stats() {
        return new AdmissionStats(
                admissionRepository.count(),
                admissionRepository.countByStatus("PENDING"),
                admissionRepository.countByStatus("UNDER_REVIEW"),
                admissionRepository.countByStatus("APPROVED"),
                admissionRepository.countByStatus("REJECTED")
        );
    }

    @Transactional
    public AdmissionDetail create(CreateAdmissionRequest request) {
        AdmissionApplication app = new AdmissionApplication();
        app.setApplicationNumber(nextApplicationNumber());
        app.setFirstName(request.firstName().trim());
        app.setLastName(request.lastName().trim());
        app.setEmail(request.email().trim().toLowerCase());
        app.setPhone(request.phone());
        app.setIntakeTerm(request.intakeTerm());
        app.setNotes(request.notes());
        app.setStatus("PENDING");

        if (request.programId() != null) {
            var program = programRepository.findById(request.programId())
                    .orElseThrow(() -> new ResourceNotFoundException("Program not found"));
            app.setProgram(program);
            if (request.facultyId() == null) {
                app.setFaculty(program.getDepartment().getFaculty());
            }
        }
        if (request.facultyId() != null) {
            app.setFaculty(facultyRepository.findById(request.facultyId())
                    .orElseThrow(() -> new ResourceNotFoundException("Faculty not found")));
        }

        AdmissionApplication saved = admissionRepository.save(app);
        auditService.record(
                "ADMISSION_CREATE",
                "ADMISSION_APPLICATION",
                saved.getId().toString(),
                "SUCCESS",
                "Created application " + saved.getApplicationNumber(),
                null,
                Map.of("status", saved.getStatus(), "email", saved.getEmail())
        );
        return AdmissionDetail.from(require(saved.getId()));
    }

    @Transactional
    public AdmissionDetail decide(UUID id, DecideAdmissionRequest request) {
        AdmissionApplication app = require(id);
        String next = request.status() == null ? "" : request.status().trim().toUpperCase();
        if (!DECISION_STATUSES.contains(next)) {
            throw new ApiException("Invalid admission status", HttpStatus.BAD_REQUEST);
        }
        String before = app.getStatus();
        app.setStatus(next);
        app.setDecisionReason(request.decisionReason());
        app.setReviewedBy(SecurityUtils.requireCurrentUserId());
        app.setReviewedAt(Instant.now());
        admissionRepository.save(app);

        auditService.record(
                "ADMISSION_DECIDE",
                "ADMISSION_APPLICATION",
                app.getId().toString(),
                "SUCCESS",
                "Status " + before + " → " + next,
                Map.of("status", before),
                Map.of("status", next, "reason", request.decisionReason() == null ? "" : request.decisionReason())
        );
        return AdmissionDetail.from(require(id));
    }

    private AdmissionApplication require(UUID id) {
        return admissionRepository.findDetailedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Admission application not found"));
    }

    private String nextApplicationNumber() {
        long seq = admissionRepository.count() + 1;
        return "APP-" + LocalDate.now().getYear() + "-" + String.format("%04d", seq);
    }
}
