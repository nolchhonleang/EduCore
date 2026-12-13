package com.educore.documents.repository;

import com.educore.documents.domain.DocumentAccessLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface DocumentAccessLogRepository extends JpaRepository<DocumentAccessLog, UUID> {
    Page<DocumentAccessLog> findByDocumentIdOrderByCreatedAtDesc(UUID documentId, Pageable pageable);
}
