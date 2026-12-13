package com.educore.university.repository;

import com.educore.university.domain.Lecturer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.UUID;

public interface LecturerRepository extends JpaRepository<Lecturer, UUID> {

    long countByStatus(String status);

    @Query("""
            select l from Lecturer l
            join fetch l.user
            join fetch l.department
            order by l.user.lastName
            """)
    List<Lecturer> findAllDetailed();
}
