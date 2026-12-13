package com.educore.search.service;

import com.educore.documents.repository.ManagedDocumentRepository;
import com.educore.search.web.dto.SearchDtos.SearchHit;
import com.educore.search.web.dto.SearchDtos.SearchResponse;
import com.educore.security.SecurityUtils;
import com.educore.university.repository.AcademicProgramRepository;
import com.educore.university.repository.FacultyRepository;
import com.educore.university.repository.StudentRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

@Service
public class GlobalSearchService {

    private final StudentRepository studentRepository;
    private final FacultyRepository facultyRepository;
    private final AcademicProgramRepository programRepository;
    private final ManagedDocumentRepository documentRepository;

    public GlobalSearchService(
            StudentRepository studentRepository,
            FacultyRepository facultyRepository,
            AcademicProgramRepository programRepository,
            ManagedDocumentRepository documentRepository
    ) {
        this.studentRepository = studentRepository;
        this.facultyRepository = facultyRepository;
        this.programRepository = programRepository;
        this.documentRepository = documentRepository;
    }

    @Transactional(readOnly = true)
    public SearchResponse search(String rawQuery, int limit) {
        String q = rawQuery == null ? "" : rawQuery.trim();
        if (q.length() < 2) {
            return new SearchResponse(q, List.of(), 0);
        }
        int capped = Math.min(Math.max(limit, 1), 20);
        List<SearchHit> hits = new ArrayList<>();
        String needle = q.toLowerCase(Locale.ROOT);

        boolean canReadStudents = SecurityUtils.hasAnyAuthority("STUDENT_READ", "STUDENT_WRITE", "REPORT_EXECUTIVE", "REPORT_ACADEMIC", "SYSTEM_CONFIG");
        if (canReadStudents) {
            studentRepository.search(q, "", PageRequest.of(0, capped)).forEach(s -> hits.add(new SearchHit(
                    "STUDENT",
                    s.getId(),
                    s.getUser().getFullName(),
                    s.getStudentNumber() + (s.getProgram() != null ? " · " + s.getProgram().getName() : ""),
                    "/app/students/" + s.getId(),
                    s.getStatus()
            )));
        }

        facultyRepository.findAll().stream()
                .filter(f -> contains(f.getName(), needle) || contains(f.getCode(), needle))
                .limit(capped)
                .forEach(f -> hits.add(new SearchHit(
                        "FACULTY",
                        f.getId(),
                        f.getName(),
                        f.getCode(),
                        "/app/faculties",
                        f.getStatus()
                )));

        programRepository.findAll().stream()
                .filter(p -> contains(p.getName(), needle) || contains(p.getCode(), needle))
                .limit(capped)
                .forEach(p -> hits.add(new SearchHit(
                        "PROGRAM",
                        p.getId(),
                        p.getName(),
                        p.getCode() + " · " + p.getDepartment().getName(),
                        "/app/programs",
                        p.getStatus()
                )));

        boolean canReadDocs = SecurityUtils.hasAnyAuthority("DOCUMENT_MANAGE", "DOCUMENT_SELF", "AUDIT_READ", "SYSTEM_CONFIG");
        if (canReadDocs) {
            documentRepository.search("", "", PageRequest.of(0, 40)).stream()
                    .filter(d -> contains(d.getTitle(), needle) || contains(d.getCategory().getCode(), needle))
                    .limit(capped)
                    .forEach(d -> hits.add(new SearchHit(
                            "DOCUMENT",
                            d.getId(),
                            d.getTitle(),
                            d.getCategory().getName() + " · v" + d.getCurrentVersion(),
                            "/app/documents",
                            d.getStatus()
                    )));
        }

        List<SearchHit> ranked = hits.stream()
                .sorted(Comparator.comparing((SearchHit h) -> typeRank(h.type())).thenComparing(SearchHit::title))
                .limit(capped)
                .toList();

        return new SearchResponse(q, ranked, ranked.size());
    }

    private static boolean contains(String value, String needle) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(needle);
    }

    private static int typeRank(String type) {
        return switch (type) {
            case "STUDENT" -> 0;
            case "PROGRAM" -> 1;
            case "FACULTY" -> 2;
            case "DOCUMENT" -> 3;
            default -> 9;
        };
    }
}
