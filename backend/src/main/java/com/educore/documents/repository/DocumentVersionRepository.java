package com.educore.documents.repository;

import com.educore.documents.domain.DocumentVersion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface DocumentVersionRepository extends JpaRepository<DocumentVersion, UUID> {
    Optional<DocumentVersion> findByDocumentIdAndVersionNo(UUID documentId, int versionNo);
    List<DocumentVersion> findByDocumentIdOrderByVersionNoDesc(UUID documentId);
}
