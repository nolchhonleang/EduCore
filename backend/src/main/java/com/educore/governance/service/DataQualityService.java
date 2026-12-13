package com.educore.governance.service;

import com.educore.audit.AuditService;
import com.educore.governance.domain.DataQualityFinding;
import com.educore.governance.repository.DataQualityFindingRepository;
import com.educore.identity.repository.UserRepository;
import com.educore.security.SecurityUtils;
import com.educore.university.domain.Student;
import com.educore.university.repository.StudentRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class DataQualityService {

    private final DataQualityFindingRepository findingRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final AuditService auditService;

    @PersistenceContext
    private EntityManager entityManager;

    public DataQualityService(
            DataQualityFindingRepository findingRepository,
            StudentRepository studentRepository,
            UserRepository userRepository,
            AuditService auditService
    ) {
        this.findingRepository = findingRepository;
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public Page<DataQualityFinding> list(String status, Pageable pageable) {
        return findingRepository.findByStatusOrderByDetectedAtDesc(status == null || status.isBlank() ? "OPEN" : status, pageable);
    }

    @Transactional(readOnly = true)
    public QualitySummary summary() {
        return new QualitySummary(
                findingRepository.countByStatus("OPEN"),
                findingRepository.countByStatus("RESOLVED"),
                findingRepository.count()
        );
    }

    @Transactional
    public RunResult runChecks() {
        findingRepository.deleteOpenFindings();
        List<DataQualityFinding> findings = new ArrayList<>();

        findings.addAll(checkMissingStudentRequiredFields());
        findings.addAll(checkStudentsWithoutProgram());
        findings.addAll(checkDuplicateStudentNumbers());
        findings.addAll(checkPotentialDuplicatePeople());
        findings.addAll(checkOrphanedSql());
        findings.addAll(checkInvalidDocumentReferences());

        findingRepository.saveAll(findings);
        auditService.record(
                "DATA_QUALITY_RUN",
                "DATA_QUALITY",
                "RUN",
                "SUCCESS",
                "Executed administrative data quality scan",
                null,
                Map.of("openFindings", findings.size())
        );
        return new RunResult(findings.size(), findings.stream().map(DataQualityFinding::getCheckCode).distinct().toList());
    }

    @Transactional
    public DataQualityFinding resolve(java.util.UUID id, String note) {
        DataQualityFinding finding = findingRepository.findById(id)
                .orElseThrow(() -> new com.educore.common.exception.ResourceNotFoundException("Finding not found"));
        finding.setStatus("RESOLVED");
        finding.setResolvedAt(Instant.now());
        finding.setResolvedBy(SecurityUtils.requireCurrentUserId());
        finding.setResolutionNote(note);
        findingRepository.save(finding);
        auditService.record(
                "DATA_QUALITY_RESOLVE",
                "DATA_QUALITY",
                id.toString(),
                "SUCCESS",
                note,
                Map.of("status", "OPEN"),
                Map.of("status", "RESOLVED")
        );
        return finding;
    }

    private List<DataQualityFinding> checkMissingStudentRequiredFields() {
        List<DataQualityFinding> findings = new ArrayList<>();
        for (Student student : studentRepository.findAll()) {
            List<String> missing = new ArrayList<>();
            if (student.getEmergencyContactName() == null || student.getEmergencyContactName().isBlank()) {
                missing.add("emergencyContactName");
            }
            if (student.getEmergencyContactPhone() == null || student.getEmergencyContactPhone().isBlank()) {
                missing.add("emergencyContactPhone");
            }
            if (student.getDateOfBirth() == null) {
                missing.add("dateOfBirth");
            }
            if (!missing.isEmpty()) {
                findings.add(finding(
                        "STUDENT_MISSING_REQUIRED",
                        "MEDIUM",
                        "STUDENT",
                        student.getId().toString(),
                        "Student missing recommended required fields",
                        "Student " + student.getStudentNumber() + " missing: " + String.join(", ", missing)
                ));
            }
        }
        return findings;
    }

    private List<DataQualityFinding> checkStudentsWithoutProgram() {
        List<DataQualityFinding> findings = new ArrayList<>();
        for (Student student : studentRepository.findAll()) {
            if (student.getProgram() == null && "ACTIVE".equals(student.getStatus())) {
                findings.add(finding(
                        "STUDENT_MISSING_PROGRAM",
                        "HIGH",
                        "STUDENT",
                        student.getId().toString(),
                        "Active student without program assignment",
                        "Student " + student.getStudentNumber() + " is ACTIVE but has no academic program"
                ));
            }
        }
        return findings;
    }

    private List<DataQualityFinding> checkDuplicateStudentNumbers() {
        @SuppressWarnings("unchecked")
        List<Object[]> rows = entityManager.createNativeQuery("""
                SELECT student_number, COUNT(*) AS cnt
                FROM students
                GROUP BY student_number
                HAVING COUNT(*) > 1
                """).getResultList();
        List<DataQualityFinding> findings = new ArrayList<>();
        for (Object[] row : rows) {
            findings.add(finding(
                    "DUPLICATE_STUDENT_NUMBER",
                    "CRITICAL",
                    "STUDENT",
                    String.valueOf(row[0]),
                    "Duplicate student numbers detected",
                    "student_number=" + row[0] + " count=" + row[1]
            ));
        }
        return findings;
    }

    /**
     * Flags possible duplicates for human review only.
     * Never auto-merges people based on similar names.
     */
    private List<DataQualityFinding> checkPotentialDuplicatePeople() {
        List<DataQualityFinding> findings = new ArrayList<>();
        Map<String, List<Student>> byName = new HashMap<>();
        for (Student student : studentRepository.findAll()) {
            String key = (student.getUser().getFirstName() + "|" + student.getUser().getLastName()).toLowerCase();
            byName.computeIfAbsent(key, k -> new ArrayList<>()).add(student);
        }
        for (Map.Entry<String, List<Student>> entry : byName.entrySet()) {
            if (entry.getValue().size() < 2) {
                continue;
            }
            String ids = entry.getValue().stream().map(Student::getStudentNumber).reduce((a, b) -> a + ", " + b).orElse("");
            findings.add(finding(
                    "POTENTIAL_DUPLICATE_PERSON",
                    "LOW",
                    "STUDENT",
                    entry.getValue().getFirst().getId().toString(),
                    "Potential duplicate person — review only (do not auto-merge)",
                    "Same first/last name across student numbers: " + ids + ". Manual identity verification required."
            ));
        }
        return findings;
    }

    private List<DataQualityFinding> checkOrphanedSql() {
        List<DataQualityFinding> findings = new ArrayList<>();
        Number orphanStudents = (Number) entityManager.createNativeQuery("""
                SELECT COUNT(*) FROM students s LEFT JOIN users u ON u.id = s.user_id WHERE u.id IS NULL
                """).getSingleResult();
        if (orphanStudents.longValue() > 0) {
            findings.add(finding(
                    "ORPHAN_STUDENT_USER",
                    "CRITICAL",
                    "STUDENT",
                    null,
                    "Orphaned student records without users",
                    "Count=" + orphanStudents
            ));
        }
        Number invalidProgram = (Number) entityManager.createNativeQuery("""
                SELECT COUNT(*) FROM students s
                LEFT JOIN academic_programs p ON p.id = s.program_id
                WHERE s.program_id IS NOT NULL AND p.id IS NULL
                """).getSingleResult();
        if (invalidProgram.longValue() > 0) {
            findings.add(finding(
                    "INVALID_PROGRAM_REFERENCE",
                    "CRITICAL",
                    "STUDENT",
                    null,
                    "Students reference missing academic programs",
                    "Count=" + invalidProgram
            ));
        }
        Number orphanLecturers = (Number) entityManager.createNativeQuery("""
                SELECT COUNT(*) FROM lecturers l LEFT JOIN employees e ON e.id = l.employee_id WHERE e.id IS NULL
                """).getSingleResult();
        if (orphanLecturers.longValue() > 0) {
            findings.add(finding(
                    "ORPHAN_LECTURER_EMPLOYEE",
                    "CRITICAL",
                    "EMPLOYEE",
                    null,
                    "Lecturers without employee records",
                    "Count=" + orphanLecturers
            ));
        }
        // keep userRepository referenced for future email uniqueness checks
        userRepository.count();
        return findings;
    }

    private List<DataQualityFinding> checkInvalidDocumentReferences() {
        List<DataQualityFinding> findings = new ArrayList<>();
        Number invalidStudentDocs = (Number) entityManager.createNativeQuery("""
                SELECT COUNT(*) FROM documents d
                WHERE d.deleted_at IS NULL
                  AND d.related_type = 'STUDENT'
                  AND d.related_id IS NOT NULL
                  AND NOT EXISTS (
                    SELECT 1 FROM students s WHERE CAST(s.id AS TEXT) = d.related_id
                  )
                """).getSingleResult();
        if (invalidStudentDocs.longValue() > 0) {
            findings.add(finding(
                    "INVALID_DOCUMENT_STUDENT_REF",
                    "HIGH",
                    "DOCUMENT",
                    null,
                    "Documents reference missing students",
                    "Count=" + invalidStudentDocs
            ));
        }
        Number orphanVersions = (Number) entityManager.createNativeQuery("""
                SELECT COUNT(*) FROM document_versions v
                LEFT JOIN documents d ON d.id = v.document_id
                WHERE d.id IS NULL
                """).getSingleResult();
        if (orphanVersions.longValue() > 0) {
            findings.add(finding(
                    "ORPHAN_DOCUMENT_VERSION",
                    "CRITICAL",
                    "DOCUMENT",
                    null,
                    "Document versions without parent documents",
                    "Count=" + orphanVersions
            ));
        }
        return findings;
    }

    private DataQualityFinding finding(String code, String severity, String type, String id, String title, String details) {
        DataQualityFinding f = new DataQualityFinding();
        f.setCheckCode(code);
        f.setSeverity(severity);
        f.setResourceType(type);
        f.setResourceId(id);
        f.setTitle(title);
        f.setDetails(details);
        f.setStatus("OPEN");
        return f;
    }

    public record QualitySummary(long openFindings, long resolvedFindings, long totalFindings) {
    }

    public record RunResult(int findingsCreated, List<String> checkCodes) {
    }
}
