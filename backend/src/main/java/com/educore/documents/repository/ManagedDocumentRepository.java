package com.educore.documents.repository;

import com.educore.documents.domain.ManagedDocument;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface ManagedDocumentRepository extends JpaRepository<ManagedDocument, UUID> {

    @Query("""
            select d from ManagedDocument d
            join fetch d.category
            where d.id = :id and d.deletedAt is null
            """)
    Optional<ManagedDocument> findActiveById(@Param("id") UUID id);

    @Query("""
            select d from ManagedDocument d
            join d.category c
            where d.deletedAt is null
              and (:status = '' or d.status = :status)
              and (:categoryCode = '' or c.code = :categoryCode)
            """)
    Page<ManagedDocument> search(
            @Param("status") String status,
            @Param("categoryCode") String categoryCode,
            Pageable pageable
    );

    @Query("""
            select d from ManagedDocument d
            join d.category c
            where d.deletedAt is null
              and d.ownerUserId = :ownerUserId
              and (:status = '' or d.status = :status)
              and (:categoryCode = '' or c.code = :categoryCode)
            """)
    Page<ManagedDocument> searchOwned(
            @Param("ownerUserId") UUID ownerUserId,
            @Param("status") String status,
            @Param("categoryCode") String categoryCode,
            Pageable pageable
    );
}
