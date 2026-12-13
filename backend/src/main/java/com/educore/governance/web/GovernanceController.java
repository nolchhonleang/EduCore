package com.educore.governance.web;

import com.educore.audit.AuditLog;
import com.educore.audit.AuditService;
import com.educore.common.api.ApiResponse;
import com.educore.common.api.PageRequests;
import com.educore.common.api.PageResponse;
import com.educore.governance.domain.DataOwnershipPolicy;
import com.educore.governance.domain.DataQualityFinding;
import com.educore.governance.domain.RecordChangeHistory;
import com.educore.governance.repository.DataOwnershipPolicyRepository;
import com.educore.governance.service.DataQualityService;
import com.educore.governance.service.RecordHistoryService;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/governance")
@Transactional
public class GovernanceController {

    private final DataQualityService dataQualityService;
    private final DataOwnershipPolicyRepository ownershipPolicyRepository;
    private final RecordHistoryService recordHistoryService;
    private final AuditService auditService;

    public GovernanceController(
            DataQualityService dataQualityService,
            DataOwnershipPolicyRepository ownershipPolicyRepository,
            RecordHistoryService recordHistoryService,
            AuditService auditService
    ) {
        this.dataQualityService = dataQualityService;
        this.ownershipPolicyRepository = ownershipPolicyRepository;
        this.recordHistoryService = recordHistoryService;
        this.auditService = auditService;
    }

    @GetMapping("/ownership-policies")
    @PreAuthorize("hasAnyAuthority('AUDIT_READ','SYSTEM_CONFIG','DATA_QUALITY_READ')")
    public ApiResponse<List<OwnershipResponse>> ownershipPolicies() {
        return ApiResponse.ok(ownershipPolicyRepository.findAllByOrderByResourceTypeAscActionAsc()
                .stream().map(OwnershipResponse::from).toList());
    }

    @GetMapping("/data-quality/summary")
    @PreAuthorize("hasAnyAuthority('DATA_QUALITY_READ','AUDIT_READ','SYSTEM_CONFIG','DATA_QUALITY_MANAGE')")
    public ApiResponse<DataQualityService.QualitySummary> qualitySummary() {
        return ApiResponse.ok(dataQualityService.summary());
    }

    @GetMapping("/data-quality/findings")
    @PreAuthorize("hasAnyAuthority('DATA_QUALITY_READ','AUDIT_READ','SYSTEM_CONFIG','DATA_QUALITY_MANAGE')")
    public ApiResponse<PageResponse<FindingResponse>> findings(
            @RequestParam(defaultValue = "OPEN") String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        var result = dataQualityService.list(status, PageRequests.of(page, size))
                .map(FindingResponse::from);
        return ApiResponse.ok(PageResponse.from(result));
    }

    @PostMapping("/data-quality/run")
    @PreAuthorize("hasAnyAuthority('DATA_QUALITY_MANAGE','SYSTEM_CONFIG')")
    public ApiResponse<DataQualityService.RunResult> runQualityChecks() {
        return ApiResponse.ok("Data quality scan completed", dataQualityService.runChecks());
    }

    @PostMapping("/data-quality/findings/{id}/resolve")
    @PreAuthorize("hasAnyAuthority('DATA_QUALITY_MANAGE','SYSTEM_CONFIG')")
    public ApiResponse<FindingResponse> resolve(@PathVariable UUID id, @RequestParam(required = false) String note) {
        return ApiResponse.ok(FindingResponse.from(dataQualityService.resolve(id, note)));
    }

    @GetMapping("/history/{resourceType}/{resourceId}")
    @PreAuthorize("hasAnyAuthority('AUDIT_READ','SYSTEM_CONFIG')")
    public ApiResponse<PageResponse<HistoryResponse>> recordHistory(
            @PathVariable String resourceType,
            @PathVariable String resourceId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        var result = recordHistoryService.history(resourceType, resourceId, PageRequests.of(page, size, Sort.by("createdAt").descending()))
                .map(HistoryResponse::from);
        return ApiResponse.ok(PageResponse.from(result));
    }

    @GetMapping("/audit/{resourceType}/{resourceId}")
    @PreAuthorize("hasAnyAuthority('AUDIT_READ','SYSTEM_CONFIG')")
    public ApiResponse<PageResponse<AuditResponse>> auditHistory(
            @PathVariable String resourceType,
            @PathVariable String resourceId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        var result = auditService.history(resourceType, resourceId, PageRequests.of(page, size))
                .map(AuditResponse::from);
        return ApiResponse.ok(PageResponse.from(result));
    }

    public record OwnershipResponse(String resourceType, String action, String requiredPermission, String description) {
        static OwnershipResponse from(DataOwnershipPolicy p) {
            return new OwnershipResponse(p.getResourceType(), p.getAction(), p.getRequiredPermission(), p.getDescription());
        }
    }

    public record FindingResponse(
            UUID id, String checkCode, String severity, String resourceType, String resourceId,
            String title, String details, String status, Instant detectedAt
    ) {
        static FindingResponse from(DataQualityFinding f) {
            return new FindingResponse(f.getId(), f.getCheckCode(), f.getSeverity(), f.getResourceType(), f.getResourceId(),
                    f.getTitle(), f.getDetails(), f.getStatus(), f.getDetectedAt());
        }
    }

    public record HistoryResponse(
            UUID id, String action, String fieldName, String oldValue, String newValue,
            String changeReason, String approvalStatus, String actorEmail, Instant createdAt
    ) {
        static HistoryResponse from(RecordChangeHistory h) {
            return new HistoryResponse(h.getId(), h.getAction(), h.getFieldName(), h.getOldValue(), h.getNewValue(),
                    h.getChangeReason(), h.getApprovalStatus(), h.getActorEmail(), h.getCreatedAt());
        }
    }

    public record AuditResponse(
            UUID id, String action, String outcome, String actorEmail, String changeSummary, Instant createdAt
    ) {
        static AuditResponse from(AuditLog log) {
            return new AuditResponse(log.getId(), log.getAction(), log.getOutcome(), log.getActorEmail(),
                    log.getChangeSummary(), log.getCreatedAt());
        }
    }
}
