package com.educore.university.repository;

import com.educore.university.domain.Faculty;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface FacultyRepository extends JpaRepository<Faculty, UUID> {
    List<Faculty> findByStatusOrderByNameAsc(String status);
}
