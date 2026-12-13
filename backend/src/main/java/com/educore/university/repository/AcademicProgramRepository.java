package com.educore.university.repository;

import com.educore.university.domain.AcademicProgram;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface AcademicProgramRepository extends JpaRepository<AcademicProgram, UUID> {
    List<AcademicProgram> findByStatusOrderByNameAsc(String status);
    long countByStatus(String status);
}
