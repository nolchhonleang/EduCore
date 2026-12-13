package com.educore.documents.repository;

import com.educore.documents.domain.DocumentCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface DocumentCategoryRepository extends JpaRepository<DocumentCategory, UUID> {
    Optional<DocumentCategory> findByCode(String code);
}
