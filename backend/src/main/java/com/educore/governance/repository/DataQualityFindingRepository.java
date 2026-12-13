package com.educore.governance.repository;

import com.educore.governance.domain.DataQualityFinding;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.UUID;

public interface DataQualityFindingRepository extends JpaRepository<DataQualityFinding, UUID> {

    Page<DataQualityFinding> findByStatusOrderByDetectedAtDesc(String status, Pageable pageable);

    long countByStatus(String status);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("delete from DataQualityFinding f where f.status = 'OPEN'")
    int deleteOpenFindings();
}
