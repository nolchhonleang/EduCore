package com.educore.governance.service;

import com.educore.governance.domain.RecordChangeHistory;
import com.educore.governance.repository.RecordChangeHistoryRepository;
import com.educore.security.SecurityUtils;
import com.educore.security.UserPrincipal;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class RecordHistoryService {

    private final RecordChangeHistoryRepository repository;

    public RecordHistoryService(RecordChangeHistoryRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public RecordChangeHistory recordFieldChange(
            String resourceType,
            String resourceId,
            String fieldName,
            String oldValue,
            String newValue,
            String reason
    ) {
        RecordChangeHistory history = new RecordChangeHistory();
        history.setResourceType(resourceType);
        history.setResourceId(resourceId);
        history.setAction("FIELD_CHANGE");
        history.setFieldName(fieldName);
        history.setOldValue(oldValue);
        history.setNewValue(newValue);
        history.setChangeReason(reason);
        history.setApprovalStatus("APPLIED");
        applyActorTo(history, SecurityUtils.currentUser().orElse(null));
        return repository.save(history);
    }

    @Transactional
    public RecordChangeHistory recordApprovedCorrection(
            String resourceType,
            String resourceId,
            String fieldName,
            String previousApprovedValue,
            String correctedValue,
            String reason,
            UUID approvedBy
    ) {
        RecordChangeHistory history = new RecordChangeHistory();
        history.setResourceType(resourceType);
        history.setResourceId(resourceId);
        history.setAction("CORRECTION");
        history.setFieldName(fieldName);
        history.setOldValue(previousApprovedValue);
        history.setNewValue(correctedValue);
        history.setChangeReason(reason);
        history.setApprovalStatus("APPROVED");
        history.setApprovedBy(approvedBy);
        history.setApprovedAt(java.time.Instant.now());
        history.setEffectiveFrom(java.time.Instant.now());
        applyActorTo(history, SecurityUtils.currentUser().orElse(null));
        return repository.save(history);
    }

    @Transactional(readOnly = true)
    public Page<RecordChangeHistory> history(String resourceType, String resourceId, Pageable pageable) {
        return repository.findByResourceTypeAndResourceIdOrderByCreatedAtDesc(resourceType, resourceId, pageable);
    }

    private void applyActorTo(RecordChangeHistory history, UserPrincipal principal) {
        if (principal == null) {
            return;
        }
        history.setActorUserId(principal.getId());
        history.setActorEmail(principal.getEmail());
    }
}
