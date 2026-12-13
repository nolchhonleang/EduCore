-- EduCore V2: University organizational structure

CREATE TABLE campuses (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code            VARCHAR(32) NOT NULL UNIQUE,
    name            VARCHAR(200) NOT NULL,
    address_line1   VARCHAR(255),
    address_line2   VARCHAR(255),
    city            VARCHAR(100),
    country         VARCHAR(100),
    phone           VARCHAR(40),
    email           VARCHAR(255),
    is_main         BOOLEAN NOT NULL DEFAULT FALSE,
    status          VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE faculties (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campus_id       UUID REFERENCES campuses(id),
    code            VARCHAR(32) NOT NULL UNIQUE,
    name            VARCHAR(200) NOT NULL,
    description     TEXT,
    dean_user_id    UUID REFERENCES users(id),
    status          VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    established_on  DATE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE departments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    faculty_id      UUID NOT NULL REFERENCES faculties(id),
    code            VARCHAR(32) NOT NULL UNIQUE,
    name            VARCHAR(200) NOT NULL,
    description     TEXT,
    head_user_id    UUID REFERENCES users(id),
    status          VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_departments_faculty ON departments(faculty_id);

CREATE TABLE academic_years (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code            VARCHAR(32) NOT NULL UNIQUE,
    name            VARCHAR(100) NOT NULL,
    start_date      DATE NOT NULL,
    end_date        DATE NOT NULL,
    is_current      BOOLEAN NOT NULL DEFAULT FALSE,
    status          VARCHAR(32) NOT NULL DEFAULT 'PLANNED',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_academic_year_dates CHECK (end_date > start_date)
);

CREATE TABLE semesters (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    academic_year_id UUID NOT NULL REFERENCES academic_years(id),
    code            VARCHAR(32) NOT NULL,
    name            VARCHAR(100) NOT NULL,
    sequence_no     INT NOT NULL,
    start_date      DATE NOT NULL,
    end_date        DATE NOT NULL,
    registration_open DATE,
    registration_close DATE,
    is_current      BOOLEAN NOT NULL DEFAULT FALSE,
    status          VARCHAR(32) NOT NULL DEFAULT 'PLANNED',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (academic_year_id, code),
    CONSTRAINT chk_semester_dates CHECK (end_date > start_date)
);

CREATE INDEX idx_semesters_year ON semesters(academic_year_id);

CREATE TABLE degree_levels (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code            VARCHAR(32) NOT NULL UNIQUE,
    name            VARCHAR(100) NOT NULL,
    rank_order      INT NOT NULL DEFAULT 0
);

CREATE TABLE academic_programs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    department_id   UUID NOT NULL REFERENCES departments(id),
    degree_level_id UUID NOT NULL REFERENCES degree_levels(id),
    code            VARCHAR(32) NOT NULL UNIQUE,
    name            VARCHAR(200) NOT NULL,
    description     TEXT,
    duration_years  NUMERIC(3,1) NOT NULL DEFAULT 4.0,
    total_credits   INT NOT NULL DEFAULT 120,
    status          VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_programs_department ON academic_programs(department_id);

CREATE TABLE employees (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL UNIQUE REFERENCES users(id),
    employee_number VARCHAR(32) NOT NULL UNIQUE,
    department_id   UUID REFERENCES departments(id),
    faculty_id      UUID REFERENCES faculties(id),
    employment_type VARCHAR(32) NOT NULL DEFAULT 'FULL_TIME',
    position_title  VARCHAR(150),
    hire_date       DATE,
    status          VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE lecturers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id     UUID NOT NULL UNIQUE REFERENCES employees(id),
    user_id         UUID NOT NULL UNIQUE REFERENCES users(id),
    department_id   UUID NOT NULL REFERENCES departments(id),
    title           VARCHAR(64),
    specialization  VARCHAR(255),
    office_location VARCHAR(100),
    status          VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE students (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL UNIQUE REFERENCES users(id),
    student_number  VARCHAR(32) NOT NULL UNIQUE,
    program_id      UUID REFERENCES academic_programs(id),
    department_id   UUID REFERENCES departments(id),
    faculty_id      UUID REFERENCES faculties(id),
    campus_id       UUID REFERENCES campuses(id),
    intake_semester_id UUID REFERENCES semesters(id),
    enrollment_date DATE,
    expected_graduation DATE,
    date_of_birth   DATE,
    gender          VARCHAR(32),
    nationality     VARCHAR(100),
    national_id     VARCHAR(64),
    address_line1   VARCHAR(255),
    city            VARCHAR(100),
    country         VARCHAR(100),
    emergency_contact_name VARCHAR(150),
    emergency_contact_phone VARCHAR(40),
    emergency_contact_relation VARCHAR(64),
    status          VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_students_status CHECK (status IN (
        'APPLICANT', 'ACTIVE', 'INACTIVE', 'SUSPENDED', 'WITHDRAWN',
        'GRADUATED', 'TRANSFERRED', 'DEFERRED'
    ))
);

CREATE INDEX idx_students_program ON students(program_id);
CREATE INDEX idx_students_status ON students(status);
CREATE INDEX idx_students_faculty ON students(faculty_id);
