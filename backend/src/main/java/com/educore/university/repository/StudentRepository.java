package com.educore.university.repository;

import com.educore.university.domain.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface StudentRepository extends JpaRepository<Student, UUID> {

    Optional<Student> findByStudentNumber(String studentNumber);

    Optional<Student> findByUserId(UUID userId);

    long countByStatus(String status);

    @Query("""
            select s from Student s
            left join fetch s.user
            left join fetch s.program
            left join fetch s.department
            left join fetch s.faculty
            where s.id = :id
            """)
    Optional<Student> findDetailedById(@Param("id") UUID id);

    @Query("""
            select s from Student s
            join s.user u
            where (
                lower(s.studentNumber) like lower(concat('%', :q, '%'))
                or lower(u.firstName) like lower(concat('%', :q, '%'))
                or lower(u.lastName) like lower(concat('%', :q, '%'))
                or lower(u.email) like lower(concat('%', :q, '%'))
            )
            and (:status = '' or s.status = :status)
            """)
    Page<Student> search(@Param("q") String q, @Param("status") String status, Pageable pageable);

    @Query("""
            select s from Student s
            join s.user u
            where (:status = '' or s.status = :status)
            """)
    Page<Student> findByOptionalStatus(@Param("status") String status, Pageable pageable);
}
