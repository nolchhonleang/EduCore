package com.educore.activity.web;

import com.educore.activity.web.dto.ActivityDtos.ActivityItem;
import com.educore.audit.AuditLog;
import com.educore.audit.AuditLogRepository;
import com.educore.common.api.ApiResponse;
import com.educore.common.api.PageRequests;
import com.educore.common.api.PageResponse;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/activity")
public class ActivityController {

    private final AuditLogRepository auditLogRepository;

    public ActivityController(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    @GetMapping
    @PreAuthorize("hasAnyAuthority('AUDIT_READ','SYSTEM_CONFIG','REPORT_EXECUTIVE')")
    @Transactional(readOnly = true)
    public ApiResponse<PageResponse<ActivityItem>> recent(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        var pageable = PageRequests.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        var result = auditLogRepository.findAll(pageable).map(ActivityItem::from);
        return ApiResponse.ok(PageResponse.from(result));
    }
}
