# Role Permission Matrix (Phase 5 — executed)

Password for all synthetic accounts: `EduCore@2026!`

Legend: ✅ allowed · ⛔ denied · — not tested for that cell

## Core demo roles (earlier pass)

| Capability | Admin | Registrar | Lecturer | Student | Finance | Admission |
|---|---|---|---|---|---|---|
| Login | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Executive dashboard | ✅ | ✅ | ⛔ | ⛔ | ✅ | ⛔ |
| Students list | ✅ | ✅ | ✅ | ⛔ | ✅ | ✅ |
| Students `/me` | 404* | ⛔ | ⛔ | ✅ | ⛔ | ⛔ |
| Other student IDOR | ✅ staff | ✅ | ✅ | ⛔ | ✅ | ✅ |
| Lecturers list | ✅ | ✅ | ⛔ | ⛔ | ⛔ | ⛔ |
| Documents list | ✅ | ✅ | ⛔ | ✅ owned | ⛔ | ✅ |
| Document approve | ✅ | ✅ | ⛔ | ⛔ | ⛔ | ✅ |
| Data quality summary | ✅ | ✅ | ⛔ | ⛔ | ⛔ | ⛔ |

\* Admin has `STUDENT_SELF` but no student row

## Expanded roles (V7 seed — this pass)

| Capability | UniAdmin | Dean | DeptHead | Exam | HR | Librarian | Research | Auditor |
|---|---|---|---|---|---|---|---|---|
| Login | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/auth/me` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Executive dashboard | ✅ | ✅ | ✅ | ✅ | ⛔ | ⛔ | ⛔ | ✅ |
| Students list | ✅ | ✅ | ✅ | ✅ | ⛔ | ✅ | ✅ | ✅ |
| Lecturers list | ✅ | ✅ | ✅ | ✅† | ✅ | ⛔ | ✅ | ✅ |
| Documents list | ✅ | ⛔ | ⛔ | ⛔ | ⛔ | ⛔ | ✅ | ✅ |
| DQ summary | ✅ | ⛔ | ⛔ | ⛔ | ⛔ | ⛔ | ⛔ | ✅ |
| Document approve | — | — | — | — | — | — | — | ⛔ |
| DQ run (mutate) | — | — | — | — | — | — | — | ⛔ |

† Exam officer reaches lecturers via `REPORT_ACADEMIC` on the lecturers endpoint PreAuthorize.

## Frontend notes

- Intentionally disabled controls (admissions approve, attendance, grading, global search) remain disabled — not fake-success.
- Student portal now links to live Programs catalog (DEF-013).
