package com.educore.school.web;

import com.educore.common.api.ApiResponse;
import com.educore.school.service.SchoolOpsService;
import com.educore.school.web.dto.SchoolOpsDtos.AcademicStats;
import com.educore.school.web.dto.SchoolOpsDtos.AttendanceRow;
import com.educore.school.web.dto.SchoolOpsDtos.CourseRow;
import com.educore.school.web.dto.SchoolOpsDtos.EmployeeRow;
import com.educore.school.web.dto.SchoolOpsDtos.EnrollmentRow;
import com.educore.school.web.dto.SchoolOpsDtos.FeeAccountRow;
import com.educore.school.web.dto.SchoolOpsDtos.FeeInvoiceRow;
import com.educore.school.web.dto.SchoolOpsDtos.FeePaymentRow;
import com.educore.school.web.dto.SchoolOpsDtos.FinanceStats;
import com.educore.school.web.dto.SchoolOpsDtos.GradeRow;
import com.educore.school.web.dto.SchoolOpsDtos.HelpdeskStats;
import com.educore.school.web.dto.SchoolOpsDtos.HelpdeskTicketRow;
import com.educore.school.web.dto.SchoolOpsDtos.LibraryItemRow;
import com.educore.school.web.dto.SchoolOpsDtos.LibraryLoanRow;
import com.educore.school.web.dto.SchoolOpsDtos.LibraryStats;
import com.educore.school.web.dto.SchoolOpsDtos.OfferingRow;
import com.educore.school.web.dto.SchoolOpsDtos.TimetableRow;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class SchoolOpsController {

    private final SchoolOpsService schoolOpsService;

    public SchoolOpsController(SchoolOpsService schoolOpsService) {
        this.schoolOpsService = schoolOpsService;
    }

    @GetMapping("/academic/stats")
    @PreAuthorize("hasAnyAuthority('COURSE_MANAGE','ENROLLMENT_MANAGE','REPORT_ACADEMIC','SYSTEM_CONFIG','LECTURER_READ','STUDENT_READ','STUDENT_SELF','ENROLLMENT_SELF')")
    public ApiResponse<AcademicStats> academicStats() {
        return ApiResponse.ok(schoolOpsService.academicStats());
    }

    @GetMapping("/courses")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<List<CourseRow>> courses() {
        return ApiResponse.ok(schoolOpsService.courses());
    }

    @GetMapping("/course-offerings")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<List<OfferingRow>> offerings() {
        return ApiResponse.ok(schoolOpsService.offerings());
    }

    @GetMapping("/enrollments")
    @PreAuthorize("hasAnyAuthority('ENROLLMENT_MANAGE','ENROLLMENT_SELF','STUDENT_READ','LECTURER_READ','REPORT_ACADEMIC','SYSTEM_CONFIG')")
    public ApiResponse<List<EnrollmentRow>> enrollments() {
        return ApiResponse.ok(schoolOpsService.enrollments());
    }

    @GetMapping("/timetable")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<List<TimetableRow>> timetable() {
        return ApiResponse.ok(schoolOpsService.timetable());
    }

    @GetMapping("/attendance")
    @PreAuthorize("hasAnyAuthority('ATTENDANCE_MANAGE','ATTENDANCE_SELF','LECTURER_READ','LECTURER_SELF','REPORT_ACADEMIC','SYSTEM_CONFIG')")
    public ApiResponse<List<AttendanceRow>> attendance() {
        return ApiResponse.ok(schoolOpsService.attendance());
    }

    @GetMapping("/grades")
    @PreAuthorize("hasAnyAuthority('GRADE_SUBMIT','GRADE_APPROVE','GRADE_SELF','LECTURER_READ','LECTURER_SELF','REPORT_ACADEMIC','SYSTEM_CONFIG')")
    public ApiResponse<List<GradeRow>> grades() {
        return ApiResponse.ok(schoolOpsService.grades());
    }

    @GetMapping("/finance/stats")
    @PreAuthorize("hasAnyAuthority('FINANCE_MANAGE','FINANCE_SELF','REPORT_FINANCE','SYSTEM_CONFIG')")
    public ApiResponse<FinanceStats> financeStats() {
        return ApiResponse.ok(schoolOpsService.financeStats());
    }

    @GetMapping("/finance/accounts")
    @PreAuthorize("hasAnyAuthority('FINANCE_MANAGE','FINANCE_SELF','REPORT_FINANCE','SYSTEM_CONFIG')")
    public ApiResponse<List<FeeAccountRow>> feeAccounts() {
        return ApiResponse.ok(schoolOpsService.feeAccounts());
    }

    @GetMapping("/finance/invoices")
    @PreAuthorize("hasAnyAuthority('FINANCE_MANAGE','FINANCE_SELF','REPORT_FINANCE','SYSTEM_CONFIG')")
    public ApiResponse<List<FeeInvoiceRow>> feeInvoices() {
        return ApiResponse.ok(schoolOpsService.feeInvoices());
    }

    @GetMapping("/finance/payments")
    @PreAuthorize("hasAnyAuthority('FINANCE_MANAGE','FINANCE_SELF','REPORT_FINANCE','SYSTEM_CONFIG')")
    public ApiResponse<List<FeePaymentRow>> feePayments() {
        return ApiResponse.ok(schoolOpsService.feePayments());
    }

    @GetMapping("/library/stats")
    @PreAuthorize("hasAnyAuthority('LIBRARY_MANAGE','LIBRARY_SELF','SYSTEM_CONFIG')")
    public ApiResponse<LibraryStats> libraryStats() {
        return ApiResponse.ok(schoolOpsService.libraryStats());
    }

    @GetMapping("/library/items")
    @PreAuthorize("hasAnyAuthority('LIBRARY_MANAGE','LIBRARY_SELF','SYSTEM_CONFIG')")
    public ApiResponse<List<LibraryItemRow>> libraryItems() {
        return ApiResponse.ok(schoolOpsService.libraryItems());
    }

    @GetMapping("/library/loans")
    @PreAuthorize("hasAnyAuthority('LIBRARY_MANAGE','LIBRARY_SELF','SYSTEM_CONFIG')")
    public ApiResponse<List<LibraryLoanRow>> libraryLoans() {
        return ApiResponse.ok(schoolOpsService.libraryLoans());
    }

    @GetMapping("/helpdesk/stats")
    @PreAuthorize("hasAnyAuthority('HELPDESK_MANAGE','HELPDESK_SELF','SYSTEM_CONFIG')")
    public ApiResponse<HelpdeskStats> helpdeskStats() {
        return ApiResponse.ok(schoolOpsService.helpdeskStats());
    }

    @GetMapping("/helpdesk/tickets")
    @PreAuthorize("hasAnyAuthority('HELPDESK_MANAGE','HELPDESK_SELF','SYSTEM_CONFIG')")
    public ApiResponse<List<HelpdeskTicketRow>> helpdeskTickets() {
        return ApiResponse.ok(schoolOpsService.helpdeskTickets());
    }

    @GetMapping("/hr/employees")
    @PreAuthorize("hasAnyAuthority('HR_MANAGE','SYSTEM_CONFIG','REPORT_EXECUTIVE')")
    public ApiResponse<List<EmployeeRow>> employees() {
        return ApiResponse.ok(schoolOpsService.employees());
    }
}
