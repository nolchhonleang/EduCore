# API Audit Report

Base URL tested: `http://localhost:18080`

| Method | Path | Auth | Permissions | Live result | Notes |
|--------|------|------|-------------|-------------|-------|
| POST | `/api/v1/auth/login` | Public | — | 200 | Returns access+refresh+user |
| POST | `/api/v1/auth/refresh` | Public | refresh body | Not retested this session | Implemented |
| POST | `/api/v1/auth/logout` | Optional auth | — | Not retested (browser) | Implemented |
| GET | `/api/v1/auth/me` | Bearer | authenticated | Implemented | Used by FE |
| POST | `/api/v1/auth/change-password` | Bearer | authenticated | Not Tested | Implemented |
| GET | `/api/v1/dashboard/executive` | Bearer | REPORT_* / SYSTEM_CONFIG | 200/403 matrix Passed | DEF-002 fixed |
| GET | `/api/v1/campuses` | Bearer | authenticated | Not deep-tested | Present |
| GET | `/api/v1/faculties` | Bearer | authenticated | 200 | Passed |
| GET | `/api/v1/departments` | Bearer | authenticated | Present | Optional facultyId |
| GET | `/api/v1/programs` | Bearer | authenticated | Present | FE wired |
| GET | `/api/v1/students` | Bearer | STUDENT_READ/WRITE/REPORT_* | 200 staff / 403 student | Passed |
| GET | `/api/v1/students/me` | Bearer | STUDENT_SELF | 200 student | Added this audit |
| GET | `/api/v1/students/{id}` | Bearer | READ/WRITE/SELF+owner | 200 own / 403 other | DEF-001 fixed |
| GET | `/api/v1/lecturers` | Bearer | LECTURER_READ/WRITE/REPORT_* | 200/403 matrix | Passed |

## Gaps

- No POST/PUT/PATCH/DELETE for university resources yet
- No admissions/courses/finance/etc. endpoints
- OpenAPI UI available when API is up (`/swagger-ui.html`) — not fully contract-tested this session
