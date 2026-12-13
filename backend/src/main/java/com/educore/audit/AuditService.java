package com.educore.audit;

import com.educore.security.SecurityUtils;
import com.educore.security.UserPrincipal;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.util.Map;
import java.util.Optional;

@Service
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public AuditService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    @Transactional
    public void record(
            String action,
            String resourceType,
            String resourceId,
            String outcome,
            String changeSummary,
            Map<String, Object> before,
            Map<String, Object> after
    ) {
        AuditLog log = new AuditLog();
        Optional<UserPrincipal> user = SecurityUtils.currentUser();
        user.ifPresent(principal -> {
            log.setActorUserId(principal.getId());
            log.setActorEmail(principal.getEmail());
        });
        log.setAction(action);
        log.setResourceType(resourceType);
        log.setResourceId(resourceId);
        log.setOutcome(outcome);
        log.setChangeSummary(changeSummary);
        log.setBeforeJson(before);
        log.setAfterJson(after);

        ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        if (attrs != null) {
            HttpServletRequest request = attrs.getRequest();
            String forwarded = request.getHeader("X-Forwarded-For");
            log.setIpAddress(forwarded != null && !forwarded.isBlank()
                    ? forwarded.split(",")[0].trim()
                    : request.getRemoteAddr());
            String ua = request.getHeader("User-Agent");
            if (ua != null && ua.length() > 512) {
                ua = ua.substring(0, 512);
            }
            log.setUserAgent(ua);
        }

        auditLogRepository.save(log);
    }

    @Transactional(readOnly = true)
    public Page<AuditLog> history(String resourceType, String resourceId, Pageable pageable) {
        return auditLogRepository.findByResourceTypeAndResourceIdOrderByCreatedAtDesc(resourceType, resourceId, pageable);
    }
}
