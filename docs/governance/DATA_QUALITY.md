# EduCore Data Quality

Administrative scans create findings in `data_quality_findings`. They do **not** mutate student or academic records and do **not** merge people.

## Checks

| Code | Severity | Meaning |
|---|---|---|
| `STUDENT_MISSING_REQUIRED` | MEDIUM | Missing emergency contact / DOB |
| `STUDENT_MISSING_PROGRAM` | HIGH | Active student without program |
| `DUPLICATE_STUDENT_NUMBER` | CRITICAL | Same student number more than once |
| `POTENTIAL_DUPLICATE_PERSON` | LOW | Same first+last name — **review only, never auto-merge** |
| `ORPHAN_STUDENT_USER` | CRITICAL | Student row without user |
| `INVALID_PROGRAM_REFERENCE` | CRITICAL | Student points at missing program |
| `ORPHAN_LECTURER_EMPLOYEE` | CRITICAL | Lecturer without employee |
| `INVALID_DOCUMENT_STUDENT_REF` | HIGH | Document related_id points at missing student |
| `ORPHAN_DOCUMENT_VERSION` | CRITICAL | Version without parent document |

## APIs

- `POST /api/v1/governance/data-quality/run` — run scan (`DATA_QUALITY_MANAGE` / `SYSTEM_CONFIG`)
- `GET /api/v1/governance/data-quality/summary`
- `GET /api/v1/governance/data-quality/findings?status=OPEN`
- `POST /api/v1/governance/data-quality/findings/{id}/resolve`

UI: `/app/data-quality`
