package com.educore.activity.web.dto;

import com.educore.audit.AuditLog;

import java.time.Instant;
import java.util.UUID;

public final class ActivityDtos {

    private ActivityDtos() {
    }

    public record ActivityItem(
            UUID id,
            String actorEmail,
            String action,
            String resourceType,
            String resourceId,
            String outcome,
            String changeSummary,
            Instant createdAt
    ) {
        public static ActivityItem from(AuditLog log) {
            return new ActivityItem(
                    log.getId(),
                    log.getActorEmail(),
                    log.getAction(),
                    log.getResourceType(),
                    log.getResourceId(),
                    log.getOutcome(),
                    log.getChangeSummary(),
                    log.getCreatedAt()
            );
        }
    }
}
