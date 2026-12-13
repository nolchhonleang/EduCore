package com.educore.governance.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "data_ownership_policies")
public class DataOwnershipPolicy {

    @Id
    private UUID id;

    @Column(name = "resource_type", nullable = false, length = 64)
    private String resourceType;

    @Column(nullable = false, length = 32)
    private String action;

    @Column(name = "required_permission", nullable = false, length = 128)
    private String requiredPermission;

    private String description;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    public UUID getId() { return id; }
    public String getResourceType() { return resourceType; }
    public String getAction() { return action; }
    public String getRequiredPermission() { return requiredPermission; }
    public String getDescription() { return description; }
}
