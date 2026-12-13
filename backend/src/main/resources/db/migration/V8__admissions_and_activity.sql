-- EduCore V8: Admissions applications + indexes for global search / activity

CREATE TABLE IF NOT EXISTS admission_applications (
    id UUID PRIMARY KEY,
    application_number VARCHAR(32) NOT NULL UNIQUE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(64),
    program_id UUID REFERENCES academic_programs(id),
    faculty_id UUID REFERENCES faculties(id),
    intake_term VARCHAR(64),
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    notes TEXT,
    decision_reason TEXT,
    reviewed_by UUID REFERENCES users(id),
    reviewed_at TIMESTAMPTZ,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_admission_status CHECK (status IN ('PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'WITHDRAWN'))
);

CREATE INDEX IF NOT EXISTS idx_admission_status ON admission_applications (status);
CREATE INDEX IF NOT EXISTS idx_admission_submitted ON admission_applications (submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_admission_email ON admission_applications (lower(email));

CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_students_number ON students (student_number);
CREATE INDEX IF NOT EXISTS idx_faculties_name ON faculties (lower(name));
CREATE INDEX IF NOT EXISTS idx_programs_name ON academic_programs (lower(name));
CREATE INDEX IF NOT EXISTS idx_documents_title ON documents (lower(title));

INSERT INTO admission_applications (
    id, application_number, first_name, last_name, email, phone,
    program_id, faculty_id, intake_term, status, notes, submitted_at
) VALUES
(
    'dddddddd-dddd-dddd-dddd-ddddddddd001',
    'APP-2026-0001',
    'Sopheak',
    'Chan',
    'sopheak.chan@applicant.local',
    '+855-12-111-001',
    '99999999-9999-9999-9999-999999999001',
    '55555555-5555-5555-5555-555555555001',
    'AY2026-27 SEM1',
    'PENDING',
    'Strong maths background; scholarship interest noted.',
    NOW() - INTERVAL '2 days'
),
(
    'dddddddd-dddd-dddd-dddd-ddddddddd002',
    'APP-2026-0002',
    'Dara',
    'Sok',
    'dara.sok@applicant.local',
    '+855-12-111-002',
    '99999999-9999-9999-9999-999999999002',
    '55555555-5555-5555-5555-555555555002',
    'AY2026-27 SEM1',
    'UNDER_REVIEW',
    'Interview scheduled with admissions committee.',
    NOW() - INTERVAL '5 days'
),
(
    'dddddddd-dddd-dddd-dddd-ddddddddd003',
    'APP-2026-0003',
    'Maly',
    'Vong',
    'maly.vong@applicant.local',
    '+855-12-111-003',
    '99999999-9999-9999-9999-999999999001',
    '55555555-5555-5555-5555-555555555001',
    'AY2026-27 SEM1',
    'APPROVED',
    'Offer letter pending registrar enrollment.',
    NOW() - INTERVAL '10 days'
);
