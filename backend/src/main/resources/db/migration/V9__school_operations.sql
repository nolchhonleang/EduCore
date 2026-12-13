-- EduCore V9: Full school operations (courses, enrollment, timetable, attendance,
-- grades, finance, library, helpdesk) + richer demo data

-- ========== COURSES ==========
CREATE TABLE IF NOT EXISTS courses (
    id UUID PRIMARY KEY,
    code VARCHAR(32) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    credits INT NOT NULL DEFAULT 3,
    department_id UUID REFERENCES departments(id),
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS course_offerings (
    id UUID PRIMARY KEY,
    course_id UUID NOT NULL REFERENCES courses(id),
    semester_id UUID NOT NULL REFERENCES semesters(id),
    lecturer_id UUID REFERENCES lecturers(id),
    section_code VARCHAR(16) NOT NULL DEFAULT 'A',
    capacity INT NOT NULL DEFAULT 40,
    enrolled_count INT NOT NULL DEFAULT 0,
    room VARCHAR(64),
    status VARCHAR(32) NOT NULL DEFAULT 'OPEN',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (course_id, semester_id, section_code)
);

CREATE TABLE IF NOT EXISTS enrollments (
    id UUID PRIMARY KEY,
    student_id UUID NOT NULL REFERENCES students(id),
    offering_id UUID NOT NULL REFERENCES course_offerings(id),
    status VARCHAR(32) NOT NULL DEFAULT 'ENROLLED',
    enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (student_id, offering_id)
);

CREATE TABLE IF NOT EXISTS timetable_slots (
    id UUID PRIMARY KEY,
    offering_id UUID NOT NULL REFERENCES course_offerings(id),
    day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 1 AND 7),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    room VARCHAR(64),
    UNIQUE (offering_id, day_of_week, start_time)
);

CREATE TABLE IF NOT EXISTS attendance_records (
    id UUID PRIMARY KEY,
    offering_id UUID NOT NULL REFERENCES course_offerings(id),
    student_id UUID NOT NULL REFERENCES students(id),
    session_date DATE NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'PRESENT',
    recorded_by UUID REFERENCES users(id),
    notes VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (offering_id, student_id, session_date)
);

CREATE TABLE IF NOT EXISTS grade_records (
    id UUID PRIMARY KEY,
    offering_id UUID NOT NULL REFERENCES course_offerings(id),
    student_id UUID NOT NULL REFERENCES students(id),
    assessment_type VARCHAR(64) NOT NULL,
    score NUMERIC(5,2),
    max_score NUMERIC(5,2) NOT NULL DEFAULT 100,
    letter_grade VARCHAR(8),
    status VARCHAR(32) NOT NULL DEFAULT 'SUBMITTED',
    recorded_by UUID REFERENCES users(id),
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (offering_id, student_id, assessment_type)
);

-- ========== FINANCE ==========
CREATE TABLE IF NOT EXISTS fee_accounts (
    id UUID PRIMARY KEY,
    student_id UUID NOT NULL UNIQUE REFERENCES students(id),
    currency VARCHAR(8) NOT NULL DEFAULT 'USD',
    balance NUMERIC(12,2) NOT NULL DEFAULT 0,
    status VARCHAR(32) NOT NULL DEFAULT 'OPEN',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS fee_invoices (
    id UUID PRIMARY KEY,
    fee_account_id UUID NOT NULL REFERENCES fee_accounts(id),
    invoice_number VARCHAR(32) NOT NULL UNIQUE,
    description VARCHAR(255) NOT NULL,
    amount NUMERIC(12,2) NOT NULL,
    due_date DATE,
    status VARCHAR(32) NOT NULL DEFAULT 'UNPAID',
    issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS fee_payments (
    id UUID PRIMARY KEY,
    fee_account_id UUID NOT NULL REFERENCES fee_accounts(id),
    invoice_id UUID REFERENCES fee_invoices(id),
    payment_number VARCHAR(32) NOT NULL UNIQUE,
    amount NUMERIC(12,2) NOT NULL,
    method VARCHAR(32) NOT NULL DEFAULT 'CASH',
    paid_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    received_by UUID REFERENCES users(id),
    notes VARCHAR(255)
);

-- ========== LIBRARY ==========
CREATE TABLE IF NOT EXISTS library_items (
    id UUID PRIMARY KEY,
    isbn VARCHAR(32),
    title VARCHAR(255) NOT NULL,
    author VARCHAR(200),
    category VARCHAR(64) NOT NULL DEFAULT 'GENERAL',
    copies_total INT NOT NULL DEFAULT 1,
    copies_available INT NOT NULL DEFAULT 1,
    status VARCHAR(32) NOT NULL DEFAULT 'AVAILABLE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS library_loans (
    id UUID PRIMARY KEY,
    item_id UUID NOT NULL REFERENCES library_items(id),
    borrower_user_id UUID NOT NULL REFERENCES users(id),
    loaned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    due_at TIMESTAMPTZ NOT NULL,
    returned_at TIMESTAMPTZ,
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE'
);

-- ========== HELPDESK ==========
CREATE TABLE IF NOT EXISTS helpdesk_tickets (
    id UUID PRIMARY KEY,
    ticket_number VARCHAR(32) NOT NULL UNIQUE,
    subject VARCHAR(200) NOT NULL,
    description TEXT,
    category VARCHAR(64) NOT NULL DEFAULT 'GENERAL',
    priority VARCHAR(16) NOT NULL DEFAULT 'MEDIUM',
    status VARCHAR(32) NOT NULL DEFAULT 'OPEN',
    requester_user_id UUID REFERENCES users(id),
    assignee_user_id UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_courses_code ON courses(code);
CREATE INDEX IF NOT EXISTS idx_enrollments_student ON enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_fee_invoices_status ON fee_invoices(status);
CREATE INDEX IF NOT EXISTS idx_library_loans_status ON library_loans(status);
CREATE INDEX IF NOT EXISTS idx_helpdesk_status ON helpdesk_tickets(status);

-- ========== EXTRA STUDENTS / USERS FOR REALISM ==========
INSERT INTO users (id, email, username, password_hash, first_name, last_name, display_name, status, email_verified, must_change_password, failed_login_attempts, created_at, updated_at)
VALUES
('33333333-3333-3333-3333-333333333101', 'sara.student@educore.local', 'sara.student',
 '$2a$12$placeholderhashvalue0000000000000000000000000000001', 'Sara', 'Student', 'Sara Student', 'ACTIVE', TRUE, TRUE, 0, NOW(), NOW()),
('33333333-3333-3333-3333-333333333102', 'sam.student@educore.local', 'sam.student',
 '$2a$12$placeholderhashvalue0000000000000000000000000000002', 'Sam', 'Student', 'Sam Student', 'ACTIVE', TRUE, TRUE, 0, NOW(), NOW()),
('33333333-3333-3333-3333-333333333103', 'nina.student@educore.local', 'nina.student',
 '$2a$12$placeholderhashvalue0000000000000000000000000000003', 'Nina', 'Chea', 'Nina Chea', 'ACTIVE', TRUE, TRUE, 0, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u CROSS JOIN roles r
WHERE u.id IN (
  '33333333-3333-3333-3333-333333333101',
  '33333333-3333-3333-3333-333333333102',
  '33333333-3333-3333-3333-333333333103'
) AND r.code = 'STUDENT'
ON CONFLICT DO NOTHING;

INSERT INTO students (id, user_id, student_number, program_id, department_id, faculty_id, campus_id,
                      intake_semester_id, enrollment_date, expected_graduation, date_of_birth,
                      gender, nationality, city, country, emergency_contact_name, emergency_contact_phone,
                      emergency_contact_relation, status)
VALUES
('cccccccc-cccc-cccc-cccc-ccccccccc101', '33333333-3333-3333-3333-333333333101', 'STU-2025-0201',
 '99999999-9999-9999-9999-999999999001', '66666666-6666-6666-6666-666666666001',
 '55555555-5555-5555-5555-555555555001', '44444444-4444-4444-4444-444444444001',
 '88888888-8888-8888-8888-888888888001', '2025-09-01', '2029-06-30', '2005-11-02',
 'FEMALE', 'Cambodian', 'Phnom Penh', 'Cambodia', 'Parent Sara', '+855-12-200-101', 'Parent', 'ACTIVE'),
('cccccccc-cccc-cccc-cccc-ccccccccc102', '33333333-3333-3333-3333-333333333102', 'STU-2025-0202',
 '99999999-9999-9999-9999-999999999002', '66666666-6666-6666-6666-666666666003',
 '55555555-5555-5555-5555-555555555002', '44444444-4444-4444-4444-444444444001',
 '88888888-8888-8888-8888-888888888001', '2025-09-01', '2029-06-30', '2005-03-18',
 'MALE', 'Cambodian', 'Siem Reap', 'Cambodia', 'Parent Sam', '+855-12-200-102', 'Parent', 'ACTIVE'),
('cccccccc-cccc-cccc-cccc-ccccccccc103', '33333333-3333-3333-3333-333333333103', 'STU-2025-0203',
 '99999999-9999-9999-9999-999999999001', '66666666-6666-6666-6666-666666666001',
 '55555555-5555-5555-5555-555555555001', '44444444-4444-4444-4444-444444444001',
 '88888888-8888-8888-8888-888888888001', '2025-09-01', '2029-06-30', '2006-01-22',
 'FEMALE', 'Cambodian', 'Battambang', 'Cambodia', 'Parent Nina', '+855-12-200-103', 'Parent', 'ACTIVE')
ON CONFLICT (id) DO NOTHING;

-- Extra employee for HR directory
INSERT INTO employees (id, user_id, employee_number, department_id, faculty_id, employment_type, position_title, hire_date, status)
VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa002', '33333333-3333-3333-3333-333333333005', 'EMP-1002',
 '66666666-6666-6666-6666-666666666003', '55555555-5555-5555-5555-555555555002',
 'FULL_TIME', 'Finance Officer', '2020-03-01', 'ACTIVE'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa003', '33333333-3333-3333-3333-333333333002', 'EMP-1003',
 '66666666-6666-6666-6666-666666666001', '55555555-5555-5555-5555-555555555001',
 'FULL_TIME', 'University Registrar', '2016-01-15', 'ACTIVE')
ON CONFLICT (id) DO NOTHING;

-- ========== COURSES SEED ==========
INSERT INTO courses (id, code, name, description, credits, department_id, status) VALUES
('e1111111-1111-1111-1111-111111111001', 'CSE101', 'Introduction to Programming', 'Foundations of programming with Java', 3, '66666666-6666-6666-6666-666666666001', 'ACTIVE'),
('e1111111-1111-1111-1111-111111111002', 'CSE201', 'Data Structures', 'Lists, trees, graphs, and complexity', 4, '66666666-6666-6666-6666-666666666001', 'ACTIVE'),
('e1111111-1111-1111-1111-111111111003', 'CSE301', 'Database Systems', 'Relational modeling and SQL', 3, '66666666-6666-6666-6666-666666666001', 'ACTIVE'),
('e1111111-1111-1111-1111-111111111004', 'BUS110', 'Principles of Management', 'Core management concepts', 3, '66666666-6666-6666-6666-666666666003', 'ACTIVE'),
('e1111111-1111-1111-1111-111111111005', 'ACC201', 'Financial Accounting', 'Financial statements and reporting', 3, '66666666-6666-6666-6666-666666666004', 'ACTIVE'),
('e1111111-1111-1111-1111-111111111006', 'ENG101', 'Academic English', 'Academic writing and communication', 2, '66666666-6666-6666-6666-666666666005', 'ACTIVE');

INSERT INTO course_offerings (id, course_id, semester_id, lecturer_id, section_code, capacity, enrolled_count, room, status) VALUES
('e2222222-2222-2222-2222-222222222001', 'e1111111-1111-1111-1111-111111111001', '88888888-8888-8888-8888-888888888001', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001', 'A', 40, 3, 'ENG-101', 'OPEN'),
('e2222222-2222-2222-2222-222222222002', 'e1111111-1111-1111-1111-111111111002', '88888888-8888-8888-8888-888888888001', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001', 'A', 35, 2, 'ENG-204', 'OPEN'),
('e2222222-2222-2222-2222-222222222003', 'e1111111-1111-1111-1111-111111111003', '88888888-8888-8888-8888-888888888001', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001', 'A', 30, 2, 'ENG-210', 'OPEN'),
('e2222222-2222-2222-2222-222222222004', 'e1111111-1111-1111-1111-111111111004', '88888888-8888-8888-8888-888888888001', NULL, 'A', 45, 1, 'BUS-102', 'OPEN'),
('e2222222-2222-2222-2222-222222222005', 'e1111111-1111-1111-1111-111111111006', '88888888-8888-8888-8888-888888888001', NULL, 'A', 50, 3, 'ART-01', 'OPEN');

INSERT INTO enrollments (id, student_id, offering_id, status) VALUES
('e3333333-3333-3333-3333-333333333001', 'cccccccc-cccc-cccc-cccc-ccccccccc001', 'e2222222-2222-2222-2222-222222222001', 'ENROLLED'),
('e3333333-3333-3333-3333-333333333002', 'cccccccc-cccc-cccc-cccc-ccccccccc001', 'e2222222-2222-2222-2222-222222222002', 'ENROLLED'),
('e3333333-3333-3333-3333-333333333003', 'cccccccc-cccc-cccc-cccc-ccccccccc001', 'e2222222-2222-2222-2222-222222222005', 'ENROLLED'),
('e3333333-3333-3333-3333-333333333004', 'cccccccc-cccc-cccc-cccc-ccccccccc101', 'e2222222-2222-2222-2222-222222222001', 'ENROLLED'),
('e3333333-3333-3333-3333-333333333005', 'cccccccc-cccc-cccc-cccc-ccccccccc101', 'e2222222-2222-2222-2222-222222222003', 'ENROLLED'),
('e3333333-3333-3333-3333-333333333006', 'cccccccc-cccc-cccc-cccc-ccccccccc102', 'e2222222-2222-2222-2222-222222222004', 'ENROLLED'),
('e3333333-3333-3333-3333-333333333007', 'cccccccc-cccc-cccc-cccc-ccccccccc103', 'e2222222-2222-2222-2222-222222222001', 'ENROLLED'),
('e3333333-3333-3333-3333-333333333008', 'cccccccc-cccc-cccc-cccc-ccccccccc103', 'e2222222-2222-2222-2222-222222222002', 'ENROLLED'),
('e3333333-3333-3333-3333-333333333009', 'cccccccc-cccc-cccc-cccc-ccccccccc103', 'e2222222-2222-2222-2222-222222222005', 'ENROLLED'),
('e3333333-3333-3333-3333-333333333010', 'cccccccc-cccc-cccc-cccc-ccccccccc101', 'e2222222-2222-2222-2222-222222222005', 'ENROLLED');

INSERT INTO timetable_slots (id, offering_id, day_of_week, start_time, end_time, room) VALUES
('e4444444-4444-4444-4444-444444444001', 'e2222222-2222-2222-2222-222222222001', 1, '08:00', '09:30', 'ENG-101'),
('e4444444-4444-4444-4444-444444444002', 'e2222222-2222-2222-2222-222222222001', 3, '08:00', '09:30', 'ENG-101'),
('e4444444-4444-4444-4444-444444444003', 'e2222222-2222-2222-2222-222222222002', 2, '10:00', '11:30', 'ENG-204'),
('e4444444-4444-4444-4444-444444444004', 'e2222222-2222-2222-2222-222222222002', 4, '10:00', '11:30', 'ENG-204'),
('e4444444-4444-4444-4444-444444444005', 'e2222222-2222-2222-2222-222222222003', 1, '13:00', '14:30', 'ENG-210'),
('e4444444-4444-4444-4444-444444444006', 'e2222222-2222-2222-2222-222222222004', 2, '09:00', '10:30', 'BUS-102'),
('e4444444-4444-4444-4444-444444444007', 'e2222222-2222-2222-2222-222222222005', 5, '14:00', '15:30', 'ART-01');

INSERT INTO attendance_records (id, offering_id, student_id, session_date, status, recorded_by) VALUES
('e5555555-5555-5555-5555-555555555001', 'e2222222-2222-2222-2222-222222222001', 'cccccccc-cccc-cccc-cccc-ccccccccc001', CURRENT_DATE - 2, 'PRESENT', '33333333-3333-3333-3333-333333333003'),
('e5555555-5555-5555-5555-555555555002', 'e2222222-2222-2222-2222-222222222001', 'cccccccc-cccc-cccc-cccc-ccccccccc101', CURRENT_DATE - 2, 'PRESENT', '33333333-3333-3333-3333-333333333003'),
('e5555555-5555-5555-5555-555555555003', 'e2222222-2222-2222-2222-222222222001', 'cccccccc-cccc-cccc-cccc-ccccccccc103', CURRENT_DATE - 2, 'ABSENT', '33333333-3333-3333-3333-333333333003'),
('e5555555-5555-5555-5555-555555555004', 'e2222222-2222-2222-2222-222222222001', 'cccccccc-cccc-cccc-cccc-ccccccccc001', CURRENT_DATE - 1, 'PRESENT', '33333333-3333-3333-3333-333333333003'),
('e5555555-5555-5555-5555-555555555005', 'e2222222-2222-2222-2222-222222222002', 'cccccccc-cccc-cccc-cccc-ccccccccc001', CURRENT_DATE - 1, 'LATE', '33333333-3333-3333-3333-333333333003');

INSERT INTO grade_records (id, offering_id, student_id, assessment_type, score, max_score, letter_grade, status, recorded_by) VALUES
('e6666666-6666-6666-6666-666666666001', 'e2222222-2222-2222-2222-222222222001', 'cccccccc-cccc-cccc-cccc-ccccccccc001', 'MIDTERM', 86.5, 100, 'B+', 'APPROVED', '33333333-3333-3333-3333-333333333003'),
('e6666666-6666-6666-6666-666666666002', 'e2222222-2222-2222-2222-222222222001', 'cccccccc-cccc-cccc-cccc-ccccccccc101', 'MIDTERM', 91.0, 100, 'A-', 'APPROVED', '33333333-3333-3333-3333-333333333003'),
('e6666666-6666-6666-6666-666666666003', 'e2222222-2222-2222-2222-222222222002', 'cccccccc-cccc-cccc-cccc-ccccccccc001', 'QUIZ_1', 18.0, 20, 'A', 'SUBMITTED', '33333333-3333-3333-3333-333333333003'),
('e6666666-6666-6666-6666-666666666004', 'e2222222-2222-2222-2222-222222222003', 'cccccccc-cccc-cccc-cccc-ccccccccc101', 'ASSIGNMENT_1', 42.0, 50, 'B+', 'SUBMITTED', '33333333-3333-3333-3333-333333333003');

-- ========== FINANCE SEED ==========
INSERT INTO fee_accounts (id, student_id, currency, balance, status) VALUES
('e7777777-7777-7777-7777-777777777001', 'cccccccc-cccc-cccc-cccc-ccccccccc001', 'USD', 450.00, 'OPEN'),
('e7777777-7777-7777-7777-777777777002', 'cccccccc-cccc-cccc-cccc-ccccccccc101', 'USD', 0.00, 'OPEN'),
('e7777777-7777-7777-7777-777777777003', 'cccccccc-cccc-cccc-cccc-ccccccccc102', 'USD', 1200.00, 'OPEN'),
('e7777777-7777-7777-7777-777777777004', 'cccccccc-cccc-cccc-cccc-ccccccccc103', 'USD', 200.00, 'OPEN');

INSERT INTO fee_invoices (id, fee_account_id, invoice_number, description, amount, due_date, status) VALUES
('e8888888-8888-8888-8888-888888888001', 'e7777777-7777-7777-7777-777777777001', 'INV-2026-0001', 'Tuition Semester 1 2025-26', 1200.00, '2025-09-30', 'PARTIAL'),
('e8888888-8888-8888-8888-888888888002', 'e7777777-7777-7777-7777-777777777001', 'INV-2026-0002', 'Library & Lab Fee', 150.00, '2025-10-15', 'UNPAID'),
('e8888888-8888-8888-8888-888888888003', 'e7777777-7777-7777-7777-777777777002', 'INV-2026-0003', 'Tuition Semester 1 2025-26', 1200.00, '2025-09-30', 'PAID'),
('e8888888-8888-8888-8888-888888888004', 'e7777777-7777-7777-7777-777777777003', 'INV-2026-0004', 'Tuition Semester 1 2025-26', 1200.00, '2025-09-30', 'UNPAID'),
('e8888888-8888-8888-8888-888888888005', 'e7777777-7777-7777-7777-777777777004', 'INV-2026-0005', 'Tuition Semester 1 2025-26', 1200.00, '2025-09-30', 'PARTIAL');

INSERT INTO fee_payments (id, fee_account_id, invoice_id, payment_number, amount, method, received_by, notes) VALUES
('e9999999-9999-9999-9999-999999999001', 'e7777777-7777-7777-7777-777777777001', 'e8888888-8888-8888-8888-888888888001', 'PAY-2026-0001', 750.00, 'BANK_TRANSFER', '33333333-3333-3333-3333-333333333005', 'First installment'),
('e9999999-9999-9999-9999-999999999002', 'e7777777-7777-7777-7777-777777777002', 'e8888888-8888-8888-8888-888888888003', 'PAY-2026-0002', 1200.00, 'CASH', '33333333-3333-3333-3333-333333333005', 'Full tuition'),
('e9999999-9999-9999-9999-999999999003', 'e7777777-7777-7777-7777-777777777004', 'e8888888-8888-8888-8888-888888888005', 'PAY-2026-0003', 1000.00, 'CARD', '33333333-3333-3333-3333-333333333005', 'Online payment');

-- ========== LIBRARY SEED ==========
INSERT INTO library_items (id, isbn, title, author, category, copies_total, copies_available, status) VALUES
('ea111111-1111-1111-1111-111111111001', '978-0134685991', 'Effective Java', 'Joshua Bloch', 'COMPUTING', 5, 3, 'AVAILABLE'),
('ea111111-1111-1111-1111-111111111002', '978-0262033848', 'Introduction to Algorithms', 'Cormen et al.', 'COMPUTING', 4, 2, 'AVAILABLE'),
('ea111111-1111-1111-1111-111111111003', '978-0078025631', 'Principles of Corporate Finance', 'Brealey Myers', 'BUSINESS', 3, 3, 'AVAILABLE'),
('ea111111-1111-1111-1111-111111111004', '978-0321765727', 'Database System Concepts', 'Silberschatz', 'COMPUTING', 3, 1, 'AVAILABLE'),
('ea111111-1111-1111-1111-111111111005', '978-0143127550', 'Atomic Habits', 'James Clear', 'GENERAL', 6, 5, 'AVAILABLE'),
('ea111111-1111-1111-1111-111111111006', '978-0132350884', 'Clean Code', 'Robert C. Martin', 'COMPUTING', 4, 4, 'AVAILABLE');

INSERT INTO library_loans (id, item_id, borrower_user_id, loaned_at, due_at, status) VALUES
('ea222222-2222-2222-2222-222222222001', 'ea111111-1111-1111-1111-111111111001', '33333333-3333-3333-3333-333333333004', NOW() - INTERVAL '10 days', NOW() + INTERVAL '4 days', 'ACTIVE'),
('ea222222-2222-2222-2222-222222222002', 'ea111111-1111-1111-1111-111111111002', '33333333-3333-3333-3333-333333333101', NOW() - INTERVAL '3 days', NOW() + INTERVAL '11 days', 'ACTIVE'),
('ea222222-2222-2222-2222-222222222003', 'ea111111-1111-1111-1111-111111111004', '33333333-3333-3333-3333-333333333103', NOW() - INTERVAL '20 days', NOW() - INTERVAL '6 days', 'OVERDUE'),
('ea222222-2222-2222-2222-222222222004', 'ea111111-1111-1111-1111-111111111005', '33333333-3333-3333-3333-333333333003', NOW() - INTERVAL '30 days', NOW() - INTERVAL '16 days', 'RETURNED');

UPDATE library_loans SET returned_at = NOW() - INTERVAL '15 days' WHERE id = 'ea222222-2222-2222-2222-222222222004';

-- ========== HELPDESK SEED ==========
INSERT INTO helpdesk_tickets (id, ticket_number, subject, description, category, priority, status, requester_user_id, assignee_user_id) VALUES
('eb111111-1111-1111-1111-111111111001', 'HD-2026-0001', 'Cannot access student portal documents', 'Upload succeeds but download returns 403 for own file.', 'IT', 'HIGH', 'OPEN', '33333333-3333-3333-3333-333333333004', '33333333-3333-3333-3333-333333333001'),
('eb111111-1111-1111-1111-111111111002', 'HD-2026-0002', 'Request classroom projector check', 'ENG-210 projector flickers during afternoon classes.', 'FACILITIES', 'MEDIUM', 'IN_PROGRESS', '33333333-3333-3333-3333-333333333003', '33333333-3333-3333-3333-333333333002'),
('eb111111-1111-1111-1111-111111111003', 'HD-2026-0003', 'Invoice receipt missing', 'Need official receipt for PAY-2026-0002.', 'FINANCE', 'MEDIUM', 'RESOLVED', '33333333-3333-3333-3333-333333333101', '33333333-3333-3333-3333-333333333005'),
('eb111111-1111-1111-1111-111111111004', 'HD-2026-0004', 'Library overdue clarification', 'Loan shows overdue but book was returned at counter.', 'LIBRARY', 'LOW', 'OPEN', '33333333-3333-3333-3333-333333333103', NULL);

UPDATE helpdesk_tickets SET resolved_at = NOW() - INTERVAL '1 day' WHERE id = 'eb111111-1111-1111-1111-111111111003';
