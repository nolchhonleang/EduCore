# EduCore Data Ownership & Privacy

## Ownership matrix

| Record type | Create | Review / Read | Modify | Approve | Access rule |
|---|---|---|---|---|---|
| Student information | `STUDENT_WRITE` | `STUDENT_READ`, `STUDENT_SELF` | `STUDENT_WRITE` (non-final fields) | Registrar / University Admin | Students see only own profile (`/students/me`) |
| Academic records | Enrollment/grade services (future) | `TRANSCRIPT_READ`, `TRANSCRIPT_SELF` | Corrections only via `GRADE_APPROVE` | Examination officer | Finalized grades are not silently overwritten |
| Examination results | `GRADE_SUBMIT` | Academic readers | Correction with reason | `GRADE_APPROVE` | Approval history required |
| Financial records | `FINANCE_MANAGE` | `FINANCE_MANAGE`, `FINANCE_SELF` | Finance officers | Finance approval workflow (Phase 6) | Students see own balances only |
| Employee records | `HR_MANAGE` | HR / managers | `HR_MANAGE` | HR | Payroll separated (`PAYROLL_MANAGE`) |
| Library records | `LIBRARY_MANAGE` | Staff / `LIBRARY_SELF` | Librarians | N/A | Members see own loans |
| Research documents | `RESEARCH_MANAGE` / document workflow | Authorized researchers | Document versioning | Category approval when required | Unpublished research stays restricted |
| Managed documents | `DOCUMENT_MANAGE`, `DOCUMENT_SELF` | Owner or document admin | Version upload | `DOCUMENT_MANAGE` when category requires approval | No public file URLs |
| Data quality findings | System scan | `DATA_QUALITY_READ`, `AUDIT_READ` | Resolve via `DATA_QUALITY_MANAGE` | Admin review | Findings are advisory; no auto-merge |
| Audit history | System only | `AUDIT_READ` | Never | N/A | Append-only application audit |

Policies are also seeded in `data_ownership_policies` and exposed at `GET /api/v1/governance/ownership-policies`.

## Privacy rules

1. **Data minimization** — APIs return only fields required for the caller’s role. Student self endpoints never expose other students.
2. **Role-specific visibility** — `DOCUMENT_SELF` lists and downloads only owner documents; managers/auditors see broader sets under permission checks.
3. **No public document URLs** — Files are stored under a private local path (or object storage) and served only through authenticated `GET /api/v1/documents/{id}/download`. Storage keys are never exposed as static web paths.
4. **Sensitivity labels** — Documents carry `PUBLIC|INTERNAL|CONFIDENTIAL|RESTRICTED`; downloads and access events are logged.
5. **Synthetic demos** — Demo uploads are marked `is_synthetic=true` and must not be treated as official credentials.
6. **Quality scans** — Potential name duplicates are flagged for human review only and are never auto-merged.

## Historical records

- `record_change_history` stores field changes, prior values, actors, reasons, effective dates, and approval metadata.
- `audit_logs` records action, resource, outcome, actor, and summaries.
- Finalized academic/financial values must be corrected through recorded history (`CORRECTION` with approval), not silent updates.
