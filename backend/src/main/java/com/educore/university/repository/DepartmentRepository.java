package com.educore.university.repository;

import com.educore.university.domain.Department;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface DepartmentRepository extends JpaRepository<Department, UUID> {
    List<Department> findByFacultyIdOrderByNameAsc(UUID facultyId);
}
