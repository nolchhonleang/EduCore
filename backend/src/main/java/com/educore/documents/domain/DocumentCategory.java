package com.educore.documents.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "document_categories")
public class DocumentCategory {

    @Id
    private UUID id;

    @Column(nullable = false, unique = true, length = 64)
    private String code;

    @Column(nullable = false, length = 128)
    private String name;

    private String description;

    @Column(name = "retention_days")
    private Integer retentionDays;

    @Column(name = "requires_approval", nullable = false)
    private boolean requiresApproval;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    public UUID getId() { return id; }
    public String getCode() { return code; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public Integer getRetentionDays() { return retentionDays; }
    public boolean isRequiresApproval() { return requiresApproval; }
}
