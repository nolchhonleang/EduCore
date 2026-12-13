-- Additional synthetic demo users for expanded RBAC verification.
-- Shared demo password synchronized at startup: EduCore@2026!

INSERT INTO users (id, email, username, password_hash, first_name, last_name, display_name, status, email_verified, activated_at, locale, theme) VALUES
('33333333-3333-3333-3333-333333333007', 'uniadmin@educore.local', 'uniadmin',
 '$2a$12$9urJqGQUfNk4jeZ5vDukHuz6rEym9g.loVDM9TeXnt1ioKnuXx8CC',
 'Uma', 'Admin', 'Uma University Admin', 'ACTIVE', TRUE, NOW(), 'en', 'light'),
('33333333-3333-3333-3333-333333333008', 'dean@educore.local', 'dean',
 '$2a$12$9urJqGQUfNk4jeZ5vDukHuz6rEym9g.loVDM9TeXnt1ioKnuXx8CC',
 'Dana', 'Dean', 'Dana Dean', 'ACTIVE', TRUE, NOW(), 'en', 'light'),
('33333333-3333-3333-3333-333333333009', 'depthead@educore.local', 'depthead',
 '$2a$12$9urJqGQUfNk4jeZ5vDukHuz6rEym9g.loVDM9TeXnt1ioKnuXx8CC',
 'Derek', 'Head', 'Derek Department Head', 'ACTIVE', TRUE, NOW(), 'en', 'light'),
('33333333-3333-3333-3333-333333333010', 'exam@educore.local', 'exam',
 '$2a$12$9urJqGQUfNk4jeZ5vDukHuz6rEym9g.loVDM9TeXnt1ioKnuXx8CC',
 'Eva', 'Examiner', 'Eva Examination Officer', 'ACTIVE', TRUE, NOW(), 'en', 'light'),
('33333333-3333-3333-3333-333333333011', 'hr@educore.local', 'hr',
 '$2a$12$9urJqGQUfNk4jeZ5vDukHuz6rEym9g.loVDM9TeXnt1ioKnuXx8CC',
 'Helen', 'HR', 'Helen HR Officer', 'ACTIVE', TRUE, NOW(), 'en', 'light'),
('33333333-3333-3333-3333-333333333012', 'librarian@educore.local', 'librarian',
 '$2a$12$9urJqGQUfNk4jeZ5vDukHuz6rEym9g.loVDM9TeXnt1ioKnuXx8CC',
 'Lara', 'Librarian', 'Lara Librarian', 'ACTIVE', TRUE, NOW(), 'en', 'light'),
('33333333-3333-3333-3333-333333333013', 'research@educore.local', 'research',
 '$2a$12$9urJqGQUfNk4jeZ5vDukHuz6rEym9g.loVDM9TeXnt1ioKnuXx8CC',
 'Rina', 'Research', 'Rina Research Admin', 'ACTIVE', TRUE, NOW(), 'en', 'light'),
('33333333-3333-3333-3333-333333333014', 'auditor@educore.local', 'auditor',
 '$2a$12$9urJqGQUfNk4jeZ5vDukHuz6rEym9g.loVDM9TeXnt1ioKnuXx8CC',
 'Alex', 'Auditor', 'Alex Auditor', 'ACTIVE', TRUE, NOW(), 'en', 'light')
ON CONFLICT (id) DO NOTHING;

INSERT INTO user_roles (user_id, role_id) VALUES
('33333333-3333-3333-3333-333333333007', '11111111-1111-1111-1111-111111111002'), -- UNIVERSITY_ADMIN
('33333333-3333-3333-3333-333333333008', '11111111-1111-1111-1111-111111111005'), -- DEAN
('33333333-3333-3333-3333-333333333009', '11111111-1111-1111-1111-111111111006'), -- DEPARTMENT_HEAD
('33333333-3333-3333-3333-333333333010', '11111111-1111-1111-1111-111111111010'), -- EXAMINATION_OFFICER
('33333333-3333-3333-3333-333333333011', '11111111-1111-1111-1111-111111111012'), -- HR_OFFICER
('33333333-3333-3333-3333-333333333012', '11111111-1111-1111-1111-111111111013'), -- LIBRARIAN
('33333333-3333-3333-3333-333333333013', '11111111-1111-1111-1111-111111111014'), -- RESEARCH_ADMIN
('33333333-3333-3333-3333-333333333014', '11111111-1111-1111-1111-111111111018')  -- AUDITOR
ON CONFLICT (user_id, role_id) DO NOTHING;
