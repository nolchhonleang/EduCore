-- EduCore V4: Demo university organizational data

INSERT INTO campuses (id, code, name, address_line1, city, country, phone, email, is_main, status) VALUES
('44444444-4444-4444-4444-444444444001', 'MAIN', 'EduCore Main Campus',
 '100 Knowledge Avenue', 'Phnom Penh', 'Cambodia', '+855-23-000-100', 'campus@educore.local', TRUE, 'ACTIVE');

INSERT INTO faculties (id, campus_id, code, name, description, status, established_on) VALUES
('55555555-5555-5555-5555-555555555001', '44444444-4444-4444-4444-444444444001', 'FOE',
 'Faculty of Engineering', 'Engineering and technology programs', 'ACTIVE', '2010-01-01'),
('55555555-5555-5555-5555-555555555002', '44444444-4444-4444-4444-444444444001', 'FBA',
 'Faculty of Business & Administration', 'Business, finance, and management', 'ACTIVE', '2010-01-01'),
('55555555-5555-5555-5555-555555555003', '44444444-4444-4444-4444-444444444001', 'FAS',
 'Faculty of Arts & Sciences', 'Liberal arts and sciences', 'ACTIVE', '2012-01-01');

INSERT INTO departments (id, faculty_id, code, name, description, status) VALUES
('66666666-6666-6666-6666-666666666001', '55555555-5555-5555-5555-555555555001', 'CSE',
 'Computer Science & Engineering', 'Software, AI, and computing', 'ACTIVE'),
('66666666-6666-6666-6666-666666666002', '55555555-5555-5555-5555-555555555001', 'EEE',
 'Electrical & Electronic Engineering', 'Electronics and power systems', 'ACTIVE'),
('66666666-6666-6666-6666-666666666003', '55555555-5555-5555-5555-555555555002', 'BUS',
 'Business Administration', 'Management and entrepreneurship', 'ACTIVE'),
('66666666-6666-6666-6666-666666666004', '55555555-5555-5555-5555-555555555002', 'ACC',
 'Accounting & Finance', 'Accounting and financial management', 'ACTIVE'),
('66666666-6666-6666-6666-666666666005', '55555555-5555-5555-5555-555555555003', 'ENG',
 'English Language Studies', 'English and communication', 'ACTIVE');

INSERT INTO academic_years (id, code, name, start_date, end_date, is_current, status) VALUES
('77777777-7777-7777-7777-777777777001', 'AY2025-26', 'Academic Year 2025-2026',
 '2025-09-01', '2026-08-31', TRUE, 'ACTIVE');

INSERT INTO semesters (id, academic_year_id, code, name, sequence_no, start_date, end_date,
                       registration_open, registration_close, is_current, status) VALUES
('88888888-8888-8888-8888-888888888001', '77777777-7777-7777-7777-777777777001', 'SEM1',
 'Semester 1', 1, '2025-09-01', '2026-01-15', '2025-08-01', '2025-09-15', TRUE, 'ACTIVE'),
('88888888-8888-8888-8888-888888888002', '77777777-7777-7777-7777-777777777001', 'SEM2',
 'Semester 2', 2, '2026-02-01', '2026-06-15', '2026-01-10', '2026-02-20', FALSE, 'PLANNED');

INSERT INTO academic_programs (id, department_id, degree_level_id, code, name, description, duration_years, total_credits, status) VALUES
('99999999-9999-9999-9999-999999999001', '66666666-6666-6666-6666-666666666001',
 '22222222-2222-2222-2222-222222222002', 'BSC-CSE',
 'B.Sc. Computer Science & Engineering', 'Four-year undergraduate CSE program', 4.0, 140, 'ACTIVE'),
('99999999-9999-9999-9999-999999999002', '66666666-6666-6666-6666-666666666003',
 '22222222-2222-2222-2222-222222222002', 'BBA',
 'Bachelor of Business Administration', 'Four-year undergraduate business program', 4.0, 128, 'ACTIVE'),
('99999999-9999-9999-9999-999999999003', '66666666-6666-6666-6666-666666666001',
 '22222222-2222-2222-2222-222222222003', 'MSC-SE',
 'M.Sc. Software Engineering', 'Two-year graduate software engineering program', 2.0, 48, 'ACTIVE');

INSERT INTO employees (id, user_id, employee_number, department_id, faculty_id, employment_type, position_title, hire_date, status) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001', '33333333-3333-3333-3333-333333333003', 'EMP-1001',
 '66666666-6666-6666-6666-666666666001', '55555555-5555-5555-5555-555555555001',
 'FULL_TIME', 'Senior Lecturer', '2018-08-01', 'ACTIVE');

INSERT INTO lecturers (id, employee_id, user_id, department_id, title, specialization, office_location, status) VALUES
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001',
 '33333333-3333-3333-3333-333333333003', '66666666-6666-6666-6666-666666666001',
 'Dr.', 'Software Engineering & Distributed Systems', 'ENG-301', 'ACTIVE');

INSERT INTO students (id, user_id, student_number, program_id, department_id, faculty_id, campus_id,
                      intake_semester_id, enrollment_date, expected_graduation, date_of_birth,
                      gender, nationality, city, country, emergency_contact_name, emergency_contact_phone,
                      emergency_contact_relation, status) VALUES
('cccccccc-cccc-cccc-cccc-ccccccccc001', '33333333-3333-3333-3333-333333333004', 'STU-2025-0001',
 '99999999-9999-9999-9999-999999999001', '66666666-6666-6666-6666-666666666001',
 '55555555-5555-5555-5555-555555555001', '44444444-4444-4444-4444-444444444001',
 '88888888-8888-8888-8888-888888888001', '2025-09-01', '2029-06-30', '2006-05-12',
 'FEMALE', 'Cambodian', 'Phnom Penh', 'Cambodia', 'Parent Student', '+855-12-000-001', 'Parent', 'ACTIVE');
