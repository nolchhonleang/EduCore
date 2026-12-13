package com.educore.governance.repository;

import com.educore.governance.domain.RecordChangeHistory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface RecordChangeHistoryRepository extends JpaRepository<RecordChangeHistory, UUID> {
    Page<RecordChangeHistory> findByResourceTypeAndResourceIdOrderByCreatedAtDesc(
            String resourceType, String resourceId, Pageable pageable);
}
