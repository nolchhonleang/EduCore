package com.educore.admissions.repository;

import com.educore.admissions.domain.AdmissionApplication;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface AdmissionApplicationRepository extends JpaRepository<AdmissionApplication, UUID> {

    long countByStatus(String status);

    @Query("""
            select a from AdmissionApplication a
            left join fetch a.program
            left join fetch a.faculty
            where a.id = :id
            """)
    Optional<AdmissionApplication> findDetailedById(@Param("id") UUID id);

    @Query("""
            select a from AdmissionApplication a
            left join a.program p
            left join a.faculty f
            where (:status = '' or a.status = :status)
              and (
                :q = ''
                or lower(a.applicationNumber) like lower(concat('%', :q, '%'))
                or lower(a.firstName) like lower(concat('%', :q, '%'))
                or lower(a.lastName) like lower(concat('%', :q, '%'))
                or lower(a.email) like lower(concat('%', :q, '%'))
              )
            """)
    Page<AdmissionApplication> search(@Param("q") String q, @Param("status") String status, Pageable pageable);
}
