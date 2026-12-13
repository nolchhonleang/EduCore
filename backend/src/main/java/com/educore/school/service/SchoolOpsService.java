package com.educore.school.service;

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
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.sql.Date;
import java.sql.Time;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class SchoolOpsService {

    private final JdbcTemplate jdbc;

    public SchoolOpsService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public AcademicStats academicStats() {
        Long courses = jdbc.queryForObject("select count(*) from courses where status = 'ACTIVE'", Long.class);
        Long offerings = jdbc.queryForObject("select count(*) from course_offerings where status = 'OPEN'", Long.class);
        Long enrollments = jdbc.queryForObject("select count(*) from enrollments where status = 'ENROLLED'", Long.class);
        Long attendance = jdbc.queryForObject("select count(*) from attendance_records", Long.class);
        Long grades = jdbc.queryForObject("select count(*) from grade_records", Long.class);
        return new AcademicStats(n(courses), n(offerings), n(enrollments), n(attendance), n(grades));
    }

    public List<CourseRow> courses() {
        return jdbc.query("""
                select c.id, c.code, c.name, c.description, c.credits, d.name as department_name, c.status
                from courses c
                left join departments d on d.id = c.department_id
                order by c.code
                """, (rs, i) -> new CourseRow(
                uuid(rs.getObject("id")),
                rs.getString("code"),
                rs.getString("name"),
                rs.getString("description"),
                rs.getInt("credits"),
                rs.getString("department_name"),
                rs.getString("status")
        ));
    }

    public List<OfferingRow> offerings() {
        return jdbc.query("""
                select o.id, c.code course_code, c.name course_name, o.section_code, s.code semester_code,
                       coalesce(u.first_name || ' ' || u.last_name, 'Unassigned') lecturer_name,
                       o.room, o.capacity, o.enrolled_count, o.status
                from course_offerings o
                join courses c on c.id = o.course_id
                join semesters s on s.id = o.semester_id
                left join lecturers l on l.id = o.lecturer_id
                left join users u on u.id = l.user_id
                order by c.code, o.section_code
                """, (rs, i) -> new OfferingRow(
                uuid(rs.getObject("id")),
                rs.getString("course_code"),
                rs.getString("course_name"),
                rs.getString("section_code"),
                rs.getString("semester_code"),
                rs.getString("lecturer_name"),
                rs.getString("room"),
                rs.getInt("capacity"),
                rs.getInt("enrolled_count"),
                rs.getString("status")
        ));
    }

    public List<EnrollmentRow> enrollments() {
        return jdbc.query("""
                select e.id, st.student_number, u.first_name || ' ' || u.last_name student_name,
                       c.code course_code, c.name course_name, o.section_code, e.status, e.enrolled_at
                from enrollments e
                join students st on st.id = e.student_id
                join users u on u.id = st.user_id
                join course_offerings o on o.id = e.offering_id
                join courses c on c.id = o.course_id
                order by e.enrolled_at desc
                """, (rs, i) -> new EnrollmentRow(
                uuid(rs.getObject("id")),
                rs.getString("student_number"),
                rs.getString("student_name"),
                rs.getString("course_code"),
                rs.getString("course_name"),
                rs.getString("section_code"),
                rs.getString("status"),
                instant(rs.getTimestamp("enrolled_at"))
        ));
    }

    public List<TimetableRow> timetable() {
        return jdbc.query("""
                select t.id, c.code course_code, c.name course_name, o.section_code, t.day_of_week,
                       t.start_time, t.end_time, coalesce(t.room, o.room) room,
                       coalesce(u.first_name || ' ' || u.last_name, 'Unassigned') lecturer_name
                from timetable_slots t
                join course_offerings o on o.id = t.offering_id
                join courses c on c.id = o.course_id
                left join lecturers l on l.id = o.lecturer_id
                left join users u on u.id = l.user_id
                order by t.day_of_week, t.start_time
                """, (rs, i) -> new TimetableRow(
                uuid(rs.getObject("id")),
                rs.getString("course_code"),
                rs.getString("course_name"),
                rs.getString("section_code"),
                rs.getInt("day_of_week"),
                time(rs.getTime("start_time")),
                time(rs.getTime("end_time")),
                rs.getString("room"),
                rs.getString("lecturer_name")
        ));
    }

    public List<AttendanceRow> attendance() {
        return jdbc.query("""
                select a.id, c.code course_code, st.student_number,
                       u.first_name || ' ' || u.last_name student_name, a.session_date, a.status
                from attendance_records a
                join course_offerings o on o.id = a.offering_id
                join courses c on c.id = o.course_id
                join students st on st.id = a.student_id
                join users u on u.id = st.user_id
                order by a.session_date desc, c.code
                """, (rs, i) -> new AttendanceRow(
                uuid(rs.getObject("id")),
                rs.getString("course_code"),
                rs.getString("student_number"),
                rs.getString("student_name"),
                date(rs.getDate("session_date")),
                rs.getString("status")
        ));
    }

    public List<GradeRow> grades() {
        return jdbc.query("""
                select g.id, c.code course_code, st.student_number,
                       u.first_name || ' ' || u.last_name student_name, g.assessment_type,
                       g.score, g.max_score, g.letter_grade, g.status
                from grade_records g
                join course_offerings o on o.id = g.offering_id
                join courses c on c.id = o.course_id
                join students st on st.id = g.student_id
                join users u on u.id = st.user_id
                order by g.recorded_at desc
                """, (rs, i) -> new GradeRow(
                uuid(rs.getObject("id")),
                rs.getString("course_code"),
                rs.getString("student_number"),
                rs.getString("student_name"),
                rs.getString("assessment_type"),
                rs.getBigDecimal("score"),
                rs.getBigDecimal("max_score"),
                rs.getString("letter_grade"),
                rs.getString("status")
        ));
    }

    public FinanceStats financeStats() {
        Long openAccounts = jdbc.queryForObject("select count(*) from fee_accounts where status = 'OPEN'", Long.class);
        Long unpaid = jdbc.queryForObject("select count(*) from fee_invoices where status in ('UNPAID','PARTIAL')", Long.class);
        BigDecimal outstanding = jdbc.queryForObject(
                "select coalesce(sum(balance),0) from fee_accounts where balance > 0", BigDecimal.class);
        Long payments = jdbc.queryForObject("select count(*) from fee_payments", Long.class);
        return new FinanceStats(n(openAccounts), n(unpaid), outstanding == null ? BigDecimal.ZERO : outstanding, n(payments));
    }

    public List<FeeAccountRow> feeAccounts() {
        return jdbc.query("""
                select fa.id, st.student_number, u.first_name || ' ' || u.last_name student_name,
                       fa.currency, fa.balance, fa.status
                from fee_accounts fa
                join students st on st.id = fa.student_id
                join users u on u.id = st.user_id
                order by fa.balance desc
                """, (rs, i) -> new FeeAccountRow(
                uuid(rs.getObject("id")),
                rs.getString("student_number"),
                rs.getString("student_name"),
                rs.getString("currency"),
                rs.getBigDecimal("balance"),
                rs.getString("status")
        ));
    }

    public List<FeeInvoiceRow> feeInvoices() {
        return jdbc.query("""
                select fi.id, fi.invoice_number, st.student_number,
                       u.first_name || ' ' || u.last_name student_name, fi.description,
                       fi.amount, fi.due_date, fi.status
                from fee_invoices fi
                join fee_accounts fa on fa.id = fi.fee_account_id
                join students st on st.id = fa.student_id
                join users u on u.id = st.user_id
                order by fi.issued_at desc
                """, (rs, i) -> new FeeInvoiceRow(
                uuid(rs.getObject("id")),
                rs.getString("invoice_number"),
                rs.getString("student_number"),
                rs.getString("student_name"),
                rs.getString("description"),
                rs.getBigDecimal("amount"),
                date(rs.getDate("due_date")),
                rs.getString("status")
        ));
    }

    public List<FeePaymentRow> feePayments() {
        return jdbc.query("""
                select fp.id, fp.payment_number, st.student_number, fp.amount, fp.method, fp.paid_at, fp.notes
                from fee_payments fp
                join fee_accounts fa on fa.id = fp.fee_account_id
                join students st on st.id = fa.student_id
                order by fp.paid_at desc
                """, (rs, i) -> new FeePaymentRow(
                uuid(rs.getObject("id")),
                rs.getString("payment_number"),
                rs.getString("student_number"),
                rs.getBigDecimal("amount"),
                rs.getString("method"),
                instant(rs.getTimestamp("paid_at")),
                rs.getString("notes")
        ));
    }

    public LibraryStats libraryStats() {
        Long items = jdbc.queryForObject("select count(*) from library_items", Long.class);
        Long available = jdbc.queryForObject("select coalesce(sum(copies_available),0) from library_items", Long.class);
        Long active = jdbc.queryForObject("select count(*) from library_loans where status = 'ACTIVE'", Long.class);
        Long overdue = jdbc.queryForObject("select count(*) from library_loans where status = 'OVERDUE'", Long.class);
        return new LibraryStats(n(items), n(available), n(active), n(overdue));
    }

    public List<LibraryItemRow> libraryItems() {
        return jdbc.query("""
                select id, isbn, title, author, category, copies_total, copies_available, status
                from library_items order by title
                """, (rs, i) -> new LibraryItemRow(
                uuid(rs.getObject("id")),
                rs.getString("isbn"),
                rs.getString("title"),
                rs.getString("author"),
                rs.getString("category"),
                rs.getInt("copies_total"),
                rs.getInt("copies_available"),
                rs.getString("status")
        ));
    }

    public List<LibraryLoanRow> libraryLoans() {
        return jdbc.query("""
                select l.id, i.title, u.first_name || ' ' || u.last_name borrower_name,
                       l.loaned_at, l.due_at, l.returned_at, l.status
                from library_loans l
                join library_items i on i.id = l.item_id
                join users u on u.id = l.borrower_user_id
                order by l.loaned_at desc
                """, (rs, i) -> new LibraryLoanRow(
                uuid(rs.getObject("id")),
                rs.getString("title"),
                rs.getString("borrower_name"),
                instant(rs.getTimestamp("loaned_at")),
                instant(rs.getTimestamp("due_at")),
                instant(rs.getTimestamp("returned_at")),
                rs.getString("status")
        ));
    }

    public HelpdeskStats helpdeskStats() {
        Long open = jdbc.queryForObject("select count(*) from helpdesk_tickets where status = 'OPEN'", Long.class);
        Long progress = jdbc.queryForObject("select count(*) from helpdesk_tickets where status = 'IN_PROGRESS'", Long.class);
        Long resolved = jdbc.queryForObject("select count(*) from helpdesk_tickets where status = 'RESOLVED'", Long.class);
        Long high = jdbc.queryForObject("select count(*) from helpdesk_tickets where priority = 'HIGH' and status <> 'RESOLVED'", Long.class);
        return new HelpdeskStats(n(open), n(progress), n(resolved), n(high));
    }

    public List<HelpdeskTicketRow> helpdeskTickets() {
        return jdbc.query("""
                select t.id, t.ticket_number, t.subject, t.category, t.priority, t.status,
                       coalesce(rq.first_name || ' ' || rq.last_name, 'Unknown') requester_name,
                       coalesce(asg.first_name || ' ' || asg.last_name, 'Unassigned') assignee_name,
                       t.created_at
                from helpdesk_tickets t
                left join users rq on rq.id = t.requester_user_id
                left join users asg on asg.id = t.assignee_user_id
                order by t.created_at desc
                """, (rs, i) -> new HelpdeskTicketRow(
                uuid(rs.getObject("id")),
                rs.getString("ticket_number"),
                rs.getString("subject"),
                rs.getString("category"),
                rs.getString("priority"),
                rs.getString("status"),
                rs.getString("requester_name"),
                rs.getString("assignee_name"),
                instant(rs.getTimestamp("created_at"))
        ));
    }

    public List<EmployeeRow> employees() {
        return jdbc.query("""
                select e.id, e.employee_number, u.first_name || ' ' || u.last_name full_name, u.email,
                       e.position_title, d.name department_name, e.employment_type, e.status, e.hire_date
                from employees e
                join users u on u.id = e.user_id
                left join departments d on d.id = e.department_id
                order by e.employee_number
                """, (rs, i) -> new EmployeeRow(
                uuid(rs.getObject("id")),
                rs.getString("employee_number"),
                rs.getString("full_name"),
                rs.getString("email"),
                rs.getString("position_title"),
                rs.getString("department_name"),
                rs.getString("employment_type"),
                rs.getString("status"),
                date(rs.getDate("hire_date"))
        ));
    }

    public long countActiveCourses() {
        Long v = jdbc.queryForObject("select count(*) from course_offerings where status = 'OPEN'", Long.class);
        return n(v);
    }

    public long countOutstandingFeeAccounts() {
        Long v = jdbc.queryForObject("select count(*) from fee_accounts where balance > 0", Long.class);
        return n(v);
    }

    public long countActiveLibraryLoans() {
        Long v = jdbc.queryForObject("select count(*) from library_loans where status in ('ACTIVE','OVERDUE')", Long.class);
        return n(v);
    }

    private static long n(Long v) {
        return v == null ? 0 : v;
    }

    private static UUID uuid(Object value) {
        return value == null ? null : UUID.fromString(value.toString());
    }

    private static Instant instant(Timestamp ts) {
        return ts == null ? null : ts.toInstant();
    }

    private static LocalDate date(Date d) {
        return d == null ? null : d.toLocalDate();
    }

    private static LocalTime time(Time t) {
        return t == null ? null : t.toLocalTime();
    }
}
