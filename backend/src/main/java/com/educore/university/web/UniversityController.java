package com.educore.university.web;

import com.educore.common.api.ApiResponse;
import com.educore.common.api.PageRequests;
import com.educore.common.api.PageResponse;
import com.educore.university.repository.AcademicProgramRepository;
import com.educore.university.repository.CampusRepository;
import com.educore.university.repository.DepartmentRepository;
import com.educore.university.repository.FacultyRepository;
import com.educore.university.repository.LecturerRepository;
import com.educore.university.repository.StudentRepository;
import com.educore.university.service.StudentAccessService;
import com.educore.university.service.StudentWriteService;
import com.educore.university.web.dto.UniversityDtos.CampusResponse;
import com.educore.university.web.dto.UniversityDtos.CreateStudentRequest;
import com.educore.university.web.dto.UniversityDtos.DepartmentResponse;
import com.educore.university.web.dto.UniversityDtos.FacultyResponse;
import com.educore.university.web.dto.UniversityDtos.LecturerResponse;
import com.educore.university.web.dto.UniversityDtos.ProgramResponse;
import com.educore.university.web.dto.UniversityDtos.StudentDetailResponse;
import com.educore.university.web.dto.UniversityDtos.StudentSummaryResponse;
import com.educore.university.web.dto.UniversityDtos.UpdateStudentRequest;
import jakarta.validation.Valid;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
@Transactional(readOnly = true)
public class UniversityController {

    private final CampusRepository campusRepository;
    private final FacultyRepository facultyRepository;
    private final DepartmentRepository departmentRepository;
    private final AcademicProgramRepository programRepository;
    private final StudentRepository studentRepository;
    private final LecturerRepository lecturerRepository;
    private final StudentAccessService studentAccessService;
    private final StudentWriteService studentWriteService;

    public UniversityController(
            CampusRepository campusRepository,
            FacultyRepository facultyRepository,
            DepartmentRepository departmentRepository,
            AcademicProgramRepository programRepository,
            StudentRepository studentRepository,
            LecturerRepository lecturerRepository,
            StudentAccessService studentAccessService,
            StudentWriteService studentWriteService
    ) {
        this.campusRepository = campusRepository;
        this.facultyRepository = facultyRepository;
        this.departmentRepository = departmentRepository;
        this.programRepository = programRepository;
        this.studentRepository = studentRepository;
        this.lecturerRepository = lecturerRepository;
        this.studentAccessService = studentAccessService;
        this.studentWriteService = studentWriteService;
    }

    @GetMapping("/campuses")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<List<CampusResponse>> campuses() {
        return ApiResponse.ok(campusRepository.findAll().stream().map(CampusResponse::from).toList());
    }

    @GetMapping("/faculties")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<List<FacultyResponse>> faculties() {
        return ApiResponse.ok(facultyRepository.findAll().stream().map(FacultyResponse::from).toList());
    }

    @GetMapping("/departments")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<List<DepartmentResponse>> departments(@RequestParam(required = false) UUID facultyId) {
        var list = facultyId != null
                ? departmentRepository.findByFacultyIdOrderByNameAsc(facultyId)
                : departmentRepository.findAll();
        return ApiResponse.ok(list.stream().map(DepartmentResponse::from).toList());
    }

    @GetMapping("/programs")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<List<ProgramResponse>> programs() {
        return ApiResponse.ok(programRepository.findAll().stream().map(ProgramResponse::from).toList());
    }

    @GetMapping("/students")
    @PreAuthorize("hasAnyAuthority('STUDENT_READ','STUDENT_WRITE','REPORT_EXECUTIVE','REPORT_ACADEMIC')")
    public ApiResponse<PageResponse<StudentSummaryResponse>> students(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        var pageable = PageRequests.of(page, size, Sort.by("studentNumber").ascending());
        String statusFilter = status == null ? "" : status.trim();
        var result = (q == null || q.isBlank())
                ? studentRepository.findByOptionalStatus(statusFilter, pageable)
                : studentRepository.search(q.trim(), statusFilter, pageable);
        return ApiResponse.ok(PageResponse.from(result.map(StudentSummaryResponse::from)));
    }

    @GetMapping("/students/me")
    @PreAuthorize("hasAuthority('STUDENT_SELF')")
    public ApiResponse<StudentDetailResponse> myStudentProfile() {
        return ApiResponse.ok(StudentDetailResponse.from(studentAccessService.requireCurrentStudentProfile()));
    }

    @GetMapping("/students/{id}")
    @PreAuthorize("hasAnyAuthority('STUDENT_READ','STUDENT_WRITE','STUDENT_SELF')")
    public ApiResponse<StudentDetailResponse> student(@PathVariable UUID id) {
        return ApiResponse.ok(StudentDetailResponse.from(studentAccessService.requireReadableStudent(id)));
    }

    @PostMapping("/students")
    @PreAuthorize("hasAnyAuthority('STUDENT_WRITE','SYSTEM_CONFIG')")
    @Transactional
    public ApiResponse<StudentDetailResponse> createStudent(@Valid @RequestBody CreateStudentRequest request) {
        return ApiResponse.ok("Student created", studentWriteService.create(request));
    }

    @PatchMapping("/students/{id}")
    @PreAuthorize("hasAnyAuthority('STUDENT_WRITE','SYSTEM_CONFIG')")
    @Transactional
    public ApiResponse<StudentDetailResponse> updateStudent(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateStudentRequest request
    ) {
        return ApiResponse.ok("Student updated", studentWriteService.update(id, request));
    }

    @GetMapping("/lecturers")
    @PreAuthorize("hasAnyAuthority('LECTURER_READ','LECTURER_WRITE','REPORT_EXECUTIVE','REPORT_ACADEMIC')")
    public ApiResponse<List<LecturerResponse>> lecturers() {
        return ApiResponse.ok(lecturerRepository.findAllDetailed().stream().map(LecturerResponse::from).toList());
    }
}
