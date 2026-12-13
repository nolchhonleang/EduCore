-- EduCore V3: Seed roles, permissions, and demo users
-- Demo password for all seeded accounts: EduCore@2026!
-- BCrypt hash generated for that password (strength 12)

INSERT INTO roles (id, code, name, description) VALUES
('11111111-1111-1111-1111-111111111001', 'SUPER_ADMIN', 'Super Administrator', 'Full platform control'),
('11111111-1111-1111-1111-111111111002', 'UNIVERSITY_ADMIN', 'University Administrator', 'University-wide administration'),
('11111111-1111-1111-1111-111111111003', 'REGISTRAR', 'Registrar', 'Student records and enrollment'),
('11111111-1111-1111-1111-111111111004', 'ACADEMIC_DIRECTOR', 'Academic Director', 'Academic oversight'),
('11111111-1111-1111-1111-111111111005', 'DEAN', 'Dean', 'Faculty leadership'),
('11111111-1111-1111-1111-111111111006', 'DEPARTMENT_HEAD', 'Department Head', 'Department leadership'),
('11111111-1111-1111-1111-111111111007', 'LECTURER', 'Lecturer', 'Teaching and assessment'),
('11111111-1111-1111-1111-111111111008', 'STUDENT', 'Student', 'Student portal access'),
('11111111-1111-1111-1111-111111111009', 'ADMISSION_OFFICER', 'Admission Officer', 'Admissions processing'),
('11111111-1111-1111-1111-111111111010', 'EXAMINATION_OFFICER', 'Examination Officer', 'Exams and grading oversight'),
('11111111-1111-1111-1111-111111111011', 'FINANCE_OFFICER', 'Finance Officer', 'Tuition and billing'),
('11111111-1111-1111-1111-111111111012', 'HR_OFFICER', 'HR Officer', 'Human resources'),
('11111111-1111-1111-1111-111111111013', 'LIBRARIAN', 'Librarian', 'Library operations'),
('11111111-1111-1111-1111-111111111014', 'RESEARCH_ADMIN', 'Research Administrator', 'Research management'),
('11111111-1111-1111-1111-111111111015', 'STUDENT_AFFAIRS', 'Student Affairs Officer', 'Student services'),
('11111111-1111-1111-1111-111111111016', 'FACILITY_MANAGER', 'Facility Manager', 'Campus facilities'),
('11111111-1111-1111-1111-111111111017', 'IT_SUPPORT', 'IT Support Officer', 'Helpdesk and IT'),
('11111111-1111-1111-1111-111111111018', 'AUDITOR', 'Auditor', 'Read-only audit access');

INSERT INTO permissions (id, code, name, module, description) VALUES
(gen_random_uuid(), 'USER_READ', 'View users', 'IDENTITY', 'View user accounts'),
(gen_random_uuid(), 'USER_WRITE', 'Manage users', 'IDENTITY', 'Create and update users'),
(gen_random_uuid(), 'ROLE_MANAGE', 'Manage roles', 'IDENTITY', 'Assign roles and permissions'),
(gen_random_uuid(), 'AUDIT_READ', 'View audit logs', 'SECURITY', 'Read audit and security logs'),
(gen_random_uuid(), 'CAMPUS_MANAGE', 'Manage campuses', 'ORG', 'Manage campus records'),
(gen_random_uuid(), 'FACULTY_MANAGE', 'Manage faculties', 'ORG', 'Manage faculties'),
(gen_random_uuid(), 'DEPARTMENT_MANAGE', 'Manage departments', 'ORG', 'Manage departments'),
(gen_random_uuid(), 'PROGRAM_MANAGE', 'Manage programs', 'ACADEMICS', 'Manage academic programs'),
(gen_random_uuid(), 'STUDENT_READ', 'View students', 'SIS', 'View student records'),
(gen_random_uuid(), 'STUDENT_WRITE', 'Manage students', 'SIS', 'Create and update students'),
(gen_random_uuid(), 'STUDENT_SELF', 'Own student profile', 'SIS', 'Access own student data'),
(gen_random_uuid(), 'LECTURER_READ', 'View lecturers', 'HR', 'View lecturer records'),
(gen_random_uuid(), 'LECTURER_WRITE', 'Manage lecturers', 'HR', 'Manage lecturer records'),
(gen_random_uuid(), 'LECTURER_SELF', 'Own lecturer workspace', 'ACADEMICS', 'Access assigned teaching data'),
(gen_random_uuid(), 'ADMISSION_READ', 'View admissions', 'ADMISSIONS', 'View applications'),
(gen_random_uuid(), 'ADMISSION_WRITE', 'Manage admissions', 'ADMISSIONS', 'Review and decide applications'),
(gen_random_uuid(), 'ADMISSION_APPLY', 'Submit application', 'ADMISSIONS', 'Public/applicant application'),
(gen_random_uuid(), 'COURSE_MANAGE', 'Manage courses', 'ACADEMICS', 'Course catalog and offerings'),
(gen_random_uuid(), 'ENROLLMENT_MANAGE', 'Manage enrollment', 'ACADEMICS', 'Course registration admin'),
(gen_random_uuid(), 'ENROLLMENT_SELF', 'Self enrollment', 'ACADEMICS', 'Student course registration'),
(gen_random_uuid(), 'ATTENDANCE_MANAGE', 'Manage attendance', 'ACADEMICS', 'Record and approve attendance'),
(gen_random_uuid(), 'ATTENDANCE_SELF', 'View own attendance', 'ACADEMICS', 'Student attendance view'),
(gen_random_uuid(), 'EXAM_MANAGE', 'Manage examinations', 'ASSESSMENT', 'Create and schedule exams'),
(gen_random_uuid(), 'GRADE_SUBMIT', 'Submit grades', 'ASSESSMENT', 'Lecturer grade entry'),
(gen_random_uuid(), 'GRADE_APPROVE', 'Approve grades', 'ASSESSMENT', 'Examination officer approval'),
(gen_random_uuid(), 'GRADE_SELF', 'View own grades', 'ASSESSMENT', 'Student results'),
(gen_random_uuid(), 'TRANSCRIPT_READ', 'View transcripts', 'ASSESSMENT', 'Official academic records'),
(gen_random_uuid(), 'TRANSCRIPT_SELF', 'Own transcript', 'ASSESSMENT', 'Student transcript'),
(gen_random_uuid(), 'FINANCE_MANAGE', 'Manage finance', 'FINANCE', 'Billing and payments'),
(gen_random_uuid(), 'FINANCE_SELF', 'Own finances', 'FINANCE', 'Student billing view'),
(gen_random_uuid(), 'SCHOLARSHIP_MANAGE', 'Manage scholarships', 'FINANCE', 'Scholarship administration'),
(gen_random_uuid(), 'HR_MANAGE', 'Manage HR', 'HR', 'Employee administration'),
(gen_random_uuid(), 'PAYROLL_MANAGE', 'Manage payroll', 'HR', 'Payroll processing'),
(gen_random_uuid(), 'LIBRARY_MANAGE', 'Manage library', 'LIBRARY', 'Library operations'),
(gen_random_uuid(), 'LIBRARY_SELF', 'Library member', 'LIBRARY', 'Borrow and reserve'),
(gen_random_uuid(), 'RESEARCH_MANAGE', 'Manage research', 'RESEARCH', 'Research administration'),
(gen_random_uuid(), 'FACILITY_MANAGE', 'Manage facilities', 'FACILITIES', 'Campus assets and rooms'),
(gen_random_uuid(), 'ACCOMMODATION_MANAGE', 'Manage accommodation', 'CAMPUS', 'Dormitory management'),
(gen_random_uuid(), 'ALUMNI_MANAGE', 'Manage alumni', 'ALUMNI', 'Alumni and careers'),
(gen_random_uuid(), 'DOCUMENT_MANAGE', 'Manage documents', 'DOCUMENTS', 'Document workflows'),
(gen_random_uuid(), 'DOCUMENT_SELF', 'Own documents', 'DOCUMENTS', 'Student documents'),
(gen_random_uuid(), 'NOTIFICATION_MANAGE', 'Manage notifications', 'COMMS', 'Broadcast announcements'),
(gen_random_uuid(), 'HELPDesk_MANAGE', 'Manage helpdesk', 'SUPPORT', 'Ticket assignment'),
(gen_random_uuid(), 'HELPDESK_SELF', 'Create tickets', 'SUPPORT', 'Submit support requests'),
(gen_random_uuid(), 'REPORT_EXECUTIVE', 'Executive reports', 'ANALYTICS', 'University-wide analytics'),
(gen_random_uuid(), 'REPORT_ACADEMIC', 'Academic reports', 'ANALYTICS', 'Academic analytics'),
(gen_random_uuid(), 'REPORT_FINANCE', 'Finance reports', 'ANALYTICS', 'Financial analytics'),
(gen_random_uuid(), 'SYSTEM_CONFIG', 'System configuration', 'ADMIN', 'Platform settings'),
(gen_random_uuid(), 'LMS_MANAGE', 'Manage LMS', 'LMS', 'Course content management'),
(gen_random_uuid(), 'LMS_SELF', 'Access LMS', 'LMS', 'Student learning access'),
(gen_random_uuid(), 'CALENDAR_MANAGE', 'Manage calendars', 'ACADEMICS', 'Academic calendar and timetable');

-- Super Admin: all permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT '11111111-1111-1111-1111-111111111001', id FROM permissions;

-- University Admin: broad operational (exclude payroll secrets optional later)
INSERT INTO role_permissions (role_id, permission_id)
SELECT '11111111-1111-1111-1111-111111111002', id FROM permissions
WHERE code NOT IN ('PAYROLL_MANAGE');

-- Registrar
INSERT INTO role_permissions (role_id, permission_id)
SELECT '11111111-1111-1111-1111-111111111003', id FROM permissions
WHERE code IN (
    'STUDENT_READ','STUDENT_WRITE','ADMISSION_READ','ADMISSION_WRITE',
    'ENROLLMENT_MANAGE','PROGRAM_MANAGE','TRANSCRIPT_READ','DOCUMENT_MANAGE',
    'REPORT_ACADEMIC','CALENDAR_MANAGE','COURSE_MANAGE','USER_READ'
);

-- Lecturer
INSERT INTO role_permissions (role_id, permission_id)
SELECT '11111111-1111-1111-1111-111111111007', id FROM permissions
WHERE code IN (
    'LECTURER_SELF','ATTENDANCE_MANAGE','GRADE_SUBMIT','LMS_MANAGE',
    'STUDENT_READ','COURSE_MANAGE','EXAM_MANAGE','HELPDESK_SELF'
);

-- Student
INSERT INTO role_permissions (role_id, permission_id)
SELECT '11111111-1111-1111-1111-111111111008', id FROM permissions
WHERE code IN (
    'STUDENT_SELF','ENROLLMENT_SELF','ATTENDANCE_SELF','GRADE_SELF',
    'TRANSCRIPT_SELF','FINANCE_SELF','LIBRARY_SELF','LMS_SELF',
    'DOCUMENT_SELF','HELPDESK_SELF','ADMISSION_APPLY'
);

-- Admission Officer
INSERT INTO role_permissions (role_id, permission_id)
SELECT '11111111-1111-1111-1111-111111111009', id FROM permissions
WHERE code IN ('ADMISSION_READ','ADMISSION_WRITE','STUDENT_READ','DOCUMENT_MANAGE','USER_READ');

-- Examination Officer
INSERT INTO role_permissions (role_id, permission_id)
SELECT '11111111-1111-1111-1111-111111111010', id FROM permissions
WHERE code IN ('EXAM_MANAGE','GRADE_APPROVE','GRADE_SUBMIT','TRANSCRIPT_READ','REPORT_ACADEMIC','STUDENT_READ');

-- Finance Officer
INSERT INTO role_permissions (role_id, permission_id)
SELECT '11111111-1111-1111-1111-111111111011', id FROM permissions
WHERE code IN ('FINANCE_MANAGE','SCHOLARSHIP_MANAGE','REPORT_FINANCE','STUDENT_READ');

-- HR Officer
INSERT INTO role_permissions (role_id, permission_id)
SELECT '11111111-1111-1111-1111-111111111012', id FROM permissions
WHERE code IN ('HR_MANAGE','PAYROLL_MANAGE','LECTURER_READ','LECTURER_WRITE','USER_READ','USER_WRITE');

-- Librarian
INSERT INTO role_permissions (role_id, permission_id)
SELECT '11111111-1111-1111-1111-111111111013', id FROM permissions
WHERE code IN ('LIBRARY_MANAGE','STUDENT_READ');

-- Auditor (read-only)
INSERT INTO role_permissions (role_id, permission_id)
SELECT '11111111-1111-1111-1111-111111111018', id FROM permissions
WHERE code LIKE '%_READ' OR code LIKE 'REPORT_%' OR code = 'AUDIT_READ';

-- Dean
INSERT INTO role_permissions (role_id, permission_id)
SELECT '11111111-1111-1111-1111-111111111005', id FROM permissions
WHERE code IN (
    'FACULTY_MANAGE','DEPARTMENT_MANAGE','PROGRAM_MANAGE','STUDENT_READ',
    'LECTURER_READ','REPORT_ACADEMIC','COURSE_MANAGE','CALENDAR_MANAGE'
);

-- Department Head
INSERT INTO role_permissions (role_id, permission_id)
SELECT '11111111-1111-1111-1111-111111111006', id FROM permissions
WHERE code IN (
    'DEPARTMENT_MANAGE','PROGRAM_MANAGE','STUDENT_READ','LECTURER_READ',
    'COURSE_MANAGE','REPORT_ACADEMIC','ATTENDANCE_MANAGE'
);

-- Academic Director
INSERT INTO role_permissions (role_id, permission_id)
SELECT '11111111-1111-1111-1111-111111111004', id FROM permissions
WHERE code IN (
    'PROGRAM_MANAGE','COURSE_MANAGE','CALENDAR_MANAGE','EXAM_MANAGE',
    'GRADE_APPROVE','REPORT_ACADEMIC','STUDENT_READ','LECTURER_READ','TRANSCRIPT_READ'
);

-- IT Support
INSERT INTO role_permissions (role_id, permission_id)
SELECT '11111111-1111-1111-1111-111111111017', id FROM permissions
WHERE code IN ('HELPDESK_MANAGE','USER_READ','SYSTEM_CONFIG');

-- Student Affairs
INSERT INTO role_permissions (role_id, permission_id)
SELECT '11111111-1111-1111-1111-111111111015', id FROM permissions
WHERE code IN ('STUDENT_READ','ACCOMMODATION_MANAGE','HELPDESK_MANAGE','NOTIFICATION_MANAGE','ALUMNI_MANAGE');

-- Facility Manager
INSERT INTO role_permissions (role_id, permission_id)
SELECT '11111111-1111-1111-1111-111111111016', id FROM permissions
WHERE code IN ('FACILITY_MANAGE','CALENDAR_MANAGE');

-- Research Admin
INSERT INTO role_permissions (role_id, permission_id)
SELECT '11111111-1111-1111-1111-111111111014', id FROM permissions
WHERE code IN ('RESEARCH_MANAGE','LECTURER_READ','STUDENT_READ','DOCUMENT_MANAGE');

-- Degree levels
INSERT INTO degree_levels (id, code, name, rank_order) VALUES
('22222222-2222-2222-2222-222222222001', 'DIPLOMA', 'Diploma', 1),
('22222222-2222-2222-2222-222222222002', 'BACHELOR', 'Bachelor', 2),
('22222222-2222-2222-2222-222222222003', 'MASTER', 'Master', 3),
('22222222-2222-2222-2222-222222222004', 'DOCTORATE', 'Doctorate', 4);

-- Demo password: EduCore@2026!
-- bcrypt: $2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G2oQ.YqKxqKxqK is placeholder - will set via DataInitializer
-- Using a real bcrypt hash for EduCore@2026!
INSERT INTO users (id, email, username, password_hash, first_name, last_name, display_name, status, email_verified, activated_at, locale, theme) VALUES
('33333333-3333-3333-3333-333333333001', 'admin@educore.local', 'admin',
 '$2a$12$9urJqGQUfNk4jeZ5vDukHuz6rEym9g.loVDM9TeXnt1ioKnuXx8CC',
 'System', 'Administrator', 'System Administrator', 'ACTIVE', TRUE, NOW(), 'en', 'light'),
('33333333-3333-3333-3333-333333333002', 'registrar@educore.local', 'registrar',
 '$2a$12$9urJqGQUfNk4jeZ5vDukHuz6rEym9g.loVDM9TeXnt1ioKnuXx8CC',
 'Rita', 'Registrar', 'Rita Registrar', 'ACTIVE', TRUE, NOW(), 'en', 'light'),
('33333333-3333-3333-3333-333333333003', 'lecturer@educore.local', 'lecturer',
 '$2a$12$9urJqGQUfNk4jeZ5vDukHuz6rEym9g.loVDM9TeXnt1ioKnuXx8CC',
 'Liam', 'Lecturer', 'Dr. Liam Lecturer', 'ACTIVE', TRUE, NOW(), 'en', 'light'),
('33333333-3333-3333-3333-333333333004', 'student@educore.local', 'student',
 '$2a$12$9urJqGQUfNk4jeZ5vDukHuz6rEym9g.loVDM9TeXnt1ioKnuXx8CC',
 'Sara', 'Student', 'Sara Student', 'ACTIVE', TRUE, NOW(), 'en', 'light'),
('33333333-3333-3333-3333-333333333005', 'finance@educore.local', 'finance',
 '$2a$12$9urJqGQUfNk4jeZ5vDukHuz6rEym9g.loVDM9TeXnt1ioKnuXx8CC',
 'Finn', 'Finance', 'Finn Finance', 'ACTIVE', TRUE, NOW(), 'en', 'light'),
('33333333-3333-3333-3333-333333333006', 'admission@educore.local', 'admission',
 '$2a$12$9urJqGQUfNk4jeZ5vDukHuz6rEym9g.loVDM9TeXnt1ioKnuXx8CC',
 'Amy', 'Admission', 'Amy Admission', 'ACTIVE', TRUE, NOW(), 'en', 'light');

INSERT INTO user_roles (user_id, role_id) VALUES
('33333333-3333-3333-3333-333333333001', '11111111-1111-1111-1111-111111111001'),
('33333333-3333-3333-3333-333333333002', '11111111-1111-1111-1111-111111111003'),
('33333333-3333-3333-3333-333333333003', '11111111-1111-1111-1111-111111111007'),
('33333333-3333-3333-3333-333333333004', '11111111-1111-1111-1111-111111111008'),
('33333333-3333-3333-3333-333333333005', '11111111-1111-1111-1111-111111111011'),
('33333333-3333-3333-3333-333333333006', '11111111-1111-1111-1111-111111111009');
