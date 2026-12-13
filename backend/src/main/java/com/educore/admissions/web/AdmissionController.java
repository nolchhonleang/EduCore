package com.educore.admissions.web;

import com.educore.admissions.service.AdmissionService;
import com.educore.admissions.web.dto.AdmissionDtos.AdmissionDetail;
import com.educore.admissions.web.dto.AdmissionDtos.AdmissionStats;
import com.educore.admissions.web.dto.AdmissionDtos.AdmissionSummary;
import com.educore.admissions.web.dto.AdmissionDtos.CreateAdmissionRequest;
import com.educore.admissions.web.dto.AdmissionDtos.DecideAdmissionRequest;
import com.educore.common.api.ApiResponse;
import com.educore.common.api.PageRequests;
import com.educore.common.api.PageResponse;
import jakarta.validation.Valid;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admissions")
public class AdmissionController {

    private final AdmissionService admissionService;

    public AdmissionController(AdmissionService admissionService) {
        this.admissionService = admissionService;
    }

    @GetMapping("/stats")
    @PreAuthorize("hasAnyAuthority('ADMISSION_READ','ADMISSION_WRITE','SYSTEM_CONFIG')")
    public ApiResponse<AdmissionStats> stats() {
        return ApiResponse.ok(admissionService.stats());
    }

    @GetMapping
    @PreAuthorize("hasAnyAuthority('ADMISSION_READ','ADMISSION_WRITE','SYSTEM_CONFIG')")
    public ApiResponse<PageResponse<AdmissionSummary>> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        var pageable = PageRequests.of(page, size, Sort.by(Sort.Direction.DESC, "submittedAt"));
        return ApiResponse.ok(admissionService.list(q, status, pageable));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ADMISSION_READ','ADMISSION_WRITE','SYSTEM_CONFIG')")
    public ApiResponse<AdmissionDetail> get(@PathVariable UUID id) {
        return ApiResponse.ok(admissionService.get(id));
    }

    @PostMapping
    @PreAuthorize("hasAnyAuthority('ADMISSION_WRITE','SYSTEM_CONFIG')")
    public ApiResponse<AdmissionDetail> create(@Valid @RequestBody CreateAdmissionRequest request) {
        return ApiResponse.ok("Application created", admissionService.create(request));
    }

    @PostMapping("/{id}/decide")
    @PreAuthorize("hasAnyAuthority('ADMISSION_WRITE','SYSTEM_CONFIG')")
    public ApiResponse<AdmissionDetail> decide(@PathVariable UUID id, @Valid @RequestBody DecideAdmissionRequest request) {
        return ApiResponse.ok("Decision recorded", admissionService.decide(id, request));
    }
}
