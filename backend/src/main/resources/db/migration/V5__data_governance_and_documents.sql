-- EduCore V5: Data governance, document lifecycle, quality findings, record history

CREATE TABLE data_ownership_policies (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    resource_type   VARCHAR(64) NOT NULL,
    action          VARCHAR(32) NOT NULL,
    required_permission VARCHAR(128) NOT NULL,
    description     TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (resource_type, action, required_permission)
);

CREATE TABLE record_change_history (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    resource_type   VARCHAR(64) NOT NULL,
    resource_id     VARCHAR(64) NOT NULL,
    action          VARCHAR(32) NOT NULL,
    field_name      VARCHAR(128),
    old_value       TEXT,
    new_value       TEXT,
    change_reason   TEXT,
    effective_from  TIMESTAMPTZ,
    effective_to    TIMESTAMPTZ,
    actor_user_id   UUID REFERENCES users(id),
    actor_email     VARCHAR(255),
    approval_status VARCHAR(32) NOT NULL DEFAULT 'APPLIED',
    approved_by     UUID REFERENCES users(id),
    approved_at     TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_record_history_resource ON record_change_history(resource_type, resource_id);
CREATE INDEX idx_record_history_created ON record_change_history(created_at DESC);

CREATE TABLE data_quality_findings (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    check_code      VARCHAR(64) NOT NULL,
    severity        VARCHAR(16) NOT NULL,
    resource_type   VARCHAR(64) NOT NULL,
    resource_id     VARCHAR(64),
    title           VARCHAR(255) NOT NULL,
    details         TEXT NOT NULL,
    status          VARCHAR(32) NOT NULL DEFAULT 'OPEN',
    detected_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at     TIMESTAMPTZ,
    resolved_by     UUID REFERENCES users(id),
    resolution_note TEXT
);

CREATE INDEX idx_dq_findings_status ON data_quality_findings(status);
CREATE INDEX idx_dq_findings_check ON data_quality_findings(check_code);

CREATE TABLE document_categories (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code            VARCHAR(64) NOT NULL UNIQUE,
    name            VARCHAR(128) NOT NULL,
    description     TEXT,
    retention_days  INT,
    requires_approval BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE documents (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id     UUID NOT NULL REFERENCES document_categories(id),
    owner_user_id   UUID REFERENCES users(id),
    related_type    VARCHAR(64),
    related_id      VARCHAR(64),
    title           VARCHAR(255) NOT NULL,
    description     TEXT,
    status          VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
    sensitivity     VARCHAR(32) NOT NULL DEFAULT 'INTERNAL',
    current_version INT NOT NULL DEFAULT 1,
    expires_at      TIMESTAMPTZ,
    is_synthetic    BOOLEAN NOT NULL DEFAULT TRUE,
    created_by      UUID REFERENCES users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ,
    CONSTRAINT chk_documents_status CHECK (status IN (
        'DRAFT', 'PENDING_REVIEW', 'APPROVED', 'REJECTED', 'EXPIRED', 'ARCHIVED', 'DELETED'
    )),
    CONSTRAINT chk_documents_sensitivity CHECK (sensitivity IN (
        'PUBLIC', 'INTERNAL', 'CONFIDENTIAL', 'RESTRICTED'
    ))
);

CREATE INDEX idx_documents_related ON documents(related_type, related_id);
CREATE INDEX idx_documents_owner ON documents(owner_user_id);
CREATE INDEX idx_documents_status ON documents(status);

CREATE TABLE document_versions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id     UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    version_no      INT NOT NULL,
    storage_key     VARCHAR(512) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    content_type    VARCHAR(128) NOT NULL,
    size_bytes      BIGINT NOT NULL,
    checksum_sha256 VARCHAR(64) NOT NULL,
    uploaded_by     UUID REFERENCES users(id),
    uploaded_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    change_note     TEXT,
    UNIQUE (document_id, version_no)
);

CREATE TABLE document_access_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id     UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    version_no      INT,
    actor_user_id   UUID REFERENCES users(id),
    actor_email     VARCHAR(255),
    action          VARCHAR(32) NOT NULL,
    outcome         VARCHAR(32) NOT NULL,
    ip_address      VARCHAR(64),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_document_access_doc ON document_access_logs(document_id, created_at DESC);

-- Ownership matrix (create/read/update/approve/access)
INSERT INTO data_ownership_policies (resource_type, action, required_permission, description) VALUES
('STUDENT', 'CREATE', 'STUDENT_WRITE', 'Registrar/admin may create student records'),
('STUDENT', 'READ', 'STUDENT_READ', 'Staff may read student records'),
('STUDENT', 'READ_SELF', 'STUDENT_SELF', 'Student may read own record'),
('STUDENT', 'UPDATE', 'STUDENT_WRITE', 'Authorized staff may update non-final fields'),
('ACADEMIC_RECORD', 'READ', 'TRANSCRIPT_READ', 'Official academic records'),
('ACADEMIC_RECORD', 'READ_SELF', 'TRANSCRIPT_SELF', 'Student own transcript'),
('ACADEMIC_RECORD', 'CORRECT', 'GRADE_APPROVE', 'Corrections require examination approval'),
('EXAM_RESULT', 'SUBMIT', 'GRADE_SUBMIT', 'Lecturer grade submission'),
('EXAM_RESULT', 'APPROVE', 'GRADE_APPROVE', 'Examination officer approval'),
('EXAM_RESULT', 'PUBLISH', 'GRADE_APPROVE', 'Publication of results'),
('FINANCIAL_RECORD', 'MANAGE', 'FINANCE_MANAGE', 'Finance officers manage billing'),
('FINANCIAL_RECORD', 'READ_SELF', 'FINANCE_SELF', 'Student own financial view'),
('EMPLOYEE', 'MANAGE', 'HR_MANAGE', 'HR owns employee master data'),
('EMPLOYEE', 'PAYROLL', 'PAYROLL_MANAGE', 'Payroll is separately controlled'),
('LIBRARY_RECORD', 'MANAGE', 'LIBRARY_MANAGE', 'Librarian owns circulation records'),
('LIBRARY_RECORD', 'READ_SELF', 'LIBRARY_SELF', 'Member own loans'),
('RESEARCH_DOCUMENT', 'MANAGE', 'RESEARCH_MANAGE', 'Research admin unpublished research'),
('DOCUMENT', 'MANAGE', 'DOCUMENT_MANAGE', 'Document workflow administration'),
('DOCUMENT', 'READ_SELF', 'DOCUMENT_SELF', 'Owner/self document access'),
('DATA_QUALITY', 'READ', 'AUDIT_READ', 'Quality findings visibility'),
('DATA_QUALITY', 'MANAGE', 'SYSTEM_CONFIG', 'Run/resolve quality checks'),
('AUDIT_LOG', 'READ', 'AUDIT_READ', 'Audit history is read-only');

INSERT INTO document_categories (id, code, name, description, retention_days, requires_approval) VALUES
('d0d0d0d0-d0d0-d0d0-d0d0-d0d0d0d00001', 'ADMISSION', 'Admission Documents', 'Applicant supporting documents (synthetic)', 2555, TRUE),
('d0d0d0d0-d0d0-d0d0-d0d0-d0d0d0d00002', 'STUDENT', 'Student Records', 'Student administrative documents', 3650, FALSE),
('d0d0d0d0-d0d0-d0d0-d0d0-d0d0d0d00003', 'ACADEMIC', 'Academic Documents', 'Transcripts and academic certificates (synthetic samples)', 7300, TRUE),
('d0d0d0d0-d0d0-d0d0-d0d0-d0d0d0d00004', 'FINANCIAL', 'Financial Documents', 'Receipts and fee statements (synthetic)', 2555, FALSE),
('d0d0d0d0-d0d0-d0d0-d0d0-d0d0d0d00005', 'HR', 'Employee Documents', 'HR employment documents', 3650, TRUE),
('d0d0d0d0-d0d0-d0d0-d0d0-d0d0d0d00006', 'RESEARCH', 'Research Documents', 'Research proposals and publications drafts', 1825, TRUE);

-- Extra permissions if missing
INSERT INTO permissions (id, code, name, module, description)
SELECT gen_random_uuid(), 'DATA_QUALITY_READ', 'View data quality', 'GOVERNANCE', 'View data quality findings'
WHERE NOT EXISTS (SELECT 1 FROM permissions WHERE code = 'DATA_QUALITY_READ');

INSERT INTO permissions (id, code, name, module, description)
SELECT gen_random_uuid(), 'DATA_QUALITY_MANAGE', 'Manage data quality', 'GOVERNANCE', 'Run and resolve data quality checks'
WHERE NOT EXISTS (SELECT 1 FROM permissions WHERE code = 'DATA_QUALITY_MANAGE');

-- Grant to super admin + university admin + auditor (read) + registrar
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE p.code IN ('DATA_QUALITY_READ', 'DATA_QUALITY_MANAGE')
  AND r.code IN ('SUPER_ADMIN', 'UNIVERSITY_ADMIN')
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE p.code = 'DATA_QUALITY_READ'
  AND r.code IN ('AUDITOR', 'REGISTRAR')
ON CONFLICT DO NOTHING;
