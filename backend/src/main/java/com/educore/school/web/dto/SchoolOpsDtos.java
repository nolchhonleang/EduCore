package com.educore.school.web.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

public final class SchoolOpsDtos {

    private SchoolOpsDtos() {
    }

    public record CourseRow(UUID id, String code, String name, String description, int credits,
                            String departmentName, String status) {
    }

    public record OfferingRow(UUID id, String courseCode, String courseName, String sectionCode,
                              String semesterCode, String lecturerName, String room, int capacity,
                              int enrolledCount, String status) {
    }

    public record EnrollmentRow(UUID id, String studentNumber, String studentName, String courseCode,
                                String courseName, String sectionCode, String status, Instant enrolledAt) {
    }

    public record TimetableRow(UUID id, String courseCode, String courseName, String sectionCode,
                               int dayOfWeek, LocalTime startTime, LocalTime endTime, String room,
                               String lecturerName) {
    }

    public record AttendanceRow(UUID id, String courseCode, String studentNumber, String studentName,
                                LocalDate sessionDate, String status) {
    }

    public record GradeRow(UUID id, String courseCode, String studentNumber, String studentName,
                           String assessmentType, BigDecimal score, BigDecimal maxScore,
                           String letterGrade, String status) {
    }

    public record FeeAccountRow(UUID id, String studentNumber, String studentName, String currency,
                                BigDecimal balance, String status) {
    }

    public record FeeInvoiceRow(UUID id, String invoiceNumber, String studentNumber, String studentName,
                                String description, BigDecimal amount, LocalDate dueDate, String status) {
    }

    public record FeePaymentRow(UUID id, String paymentNumber, String studentNumber, BigDecimal amount,
                                String method, Instant paidAt, String notes) {
    }

    public record FinanceStats(long openAccounts, long unpaidInvoices, BigDecimal outstandingBalance,
                               long paymentsThisTerm) {
    }

    public record LibraryItemRow(UUID id, String isbn, String title, String author, String category,
                                 int copiesTotal, int copiesAvailable, String status) {
    }

    public record LibraryLoanRow(UUID id, String title, String borrowerName, Instant loanedAt,
                                 Instant dueAt, Instant returnedAt, String status) {
    }

    public record LibraryStats(long catalogItems, long availableCopies, long activeLoans, long overdueLoans) {
    }

    public record HelpdeskTicketRow(UUID id, String ticketNumber, String subject, String category,
                                    String priority, String status, String requesterName,
                                    String assigneeName, Instant createdAt) {
    }

    public record HelpdeskStats(long openTickets, long inProgress, long resolved, long highPriority) {
    }

    public record EmployeeRow(UUID id, String employeeNumber, String fullName, String email,
                              String positionTitle, String departmentName, String employmentType,
                              String status, LocalDate hireDate) {
    }

    public record AcademicStats(long courses, long activeOfferings, long enrollments,
                                long attendanceSessions, long gradeRecords) {
    }
}
