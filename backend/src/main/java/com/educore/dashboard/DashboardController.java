package com.educore.dashboard;

import com.educore.admissions.repository.AdmissionApplicationRepository;
import com.educore.common.api.ApiResponse;
import com.educore.config.EducoreProperties;
import com.educore.school.service.SchoolOpsService;
import com.educore.university.repository.AcademicProgramRepository;
import com.educore.university.repository.CampusRepository;
import com.educore.university.repository.DepartmentRepository;
import com.educore.university.repository.FacultyRepository;
import com.educore.university.repository.LecturerRepository;
import com.educore.university.repository.StudentRepository;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/dashboard")
public class DashboardController {

    private final StudentRepository studentRepository;
    private final LecturerRepository lecturerRepository;
    private final AcademicProgramRepository programRepository;
    private final FacultyRepository facultyRepository;
    private final DepartmentRepository departmentRepository;
    private final CampusRepository campusRepository;
    private final AdmissionApplicationRepository admissionApplicationRepository;
    private final SchoolOpsService schoolOpsService;
    private final EducoreProperties properties;

    public DashboardController(
            StudentRepository studentRepository,
            LecturerRepository lecturerRepository,
            AcademicProgramRepository programRepository,
            FacultyRepository facultyRepository,
            DepartmentRepository departmentRepository,
            CampusRepository campusRepository,
            AdmissionApplicationRepository admissionApplicationRepository,
            SchoolOpsService schoolOpsService,
            EducoreProperties properties
    ) {
        this.studentRepository = studentRepository;
        this.lecturerRepository = lecturerRepository;
        this.programRepository = programRepository;
        this.facultyRepository = facultyRepository;
        this.departmentRepository = departmentRepository;
        this.campusRepository = campusRepository;
        this.admissionApplicationRepository = admissionApplicationRepository;
        this.schoolOpsService = schoolOpsService;
        this.properties = properties;
    }

    @GetMapping("/executive")
    @PreAuthorize("hasAnyAuthority('REPORT_EXECUTIVE','REPORT_ACADEMIC','REPORT_FINANCE','SYSTEM_CONFIG')")
    public ApiResponse<ExecutiveDashboardResponse> executive() {
        long totalStudents = studentRepository.count();
        long activeStudents = studentRepository.countByStatus("ACTIVE");
        long lecturers = lecturerRepository.countByStatus("ACTIVE");
        long programs = programRepository.countByStatus("ACTIVE");
        long faculties = facultyRepository.count();
        long departments = departmentRepository.count();
        long campuses = campusRepository.count();
        long newApplicants = admissionApplicationRepository.countByStatus("PENDING")
                + admissionApplicationRepository.countByStatus("UNDER_REVIEW");

        return ApiResponse.ok(new ExecutiveDashboardResponse(
                properties.getUniversity().getName(),
                totalStudents,
                activeStudents,
                lecturers,
                programs,
                faculties,
                departments,
                campuses,
                newApplicants,
                schoolOpsService.countOutstandingFeeAccounts(),
                schoolOpsService.countActiveCourses(),
                schoolOpsService.countActiveLibraryLoans()
        ));
    }

    public record ExecutiveDashboardResponse(
            String universityName,
            long totalStudents,
            long activeStudents,
            long totalLecturers,
            long academicPrograms,
            long faculties,
            long departments,
            long campuses,
            long newApplicants,
            long outstandingFeeAccounts,
            long activeCourses,
            long libraryLoans
    ) {
    }
}
