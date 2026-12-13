# API Verification Report (Phase 5)

Base URL tested: `http://localhost:18080`

## Auth

| Endpoint | Method | Auth | Case | Actual | Result |
|---|---|---|---|---|---|
| `/api/v1/auth/login` | POST | Public | Valid admin | 200 + tokens | Passed |
| `/api/v1/auth/login` | POST | Public | Bad password | 401 Invalid credentials | Passed |
| `/api/v1/auth/refresh` | POST | Public | Valid refresh | 200 new tokens | Passed |
| `/api/v1/auth/refresh` | POST | Public | Reuse old refresh | 401 reuse detected | Passed |
| `/api/v1/auth/logout` | POST | Optional | With refresh | 200 | Passed |
| `/api/v1/auth/me` | GET | Required | Valid | 200 | Passed |
| `/api/v1/auth/me` | GET | None | — | 403 | Passed |
| `/api/v1/auth/change-password` | POST | Required | Wrong current | 401 | Passed |

## University / SIS

| Endpoint | Method | Role | Actual | Result |
|---|---|---|---|---|
| `/students` | GET | Admin/Registrar/Lecturer/Finance/Admission | 200 | Passed |
| `/students` | GET | Student | 403 | Passed |
| `/students` | GET | Unauth | 403 | Passed |
| `/students?size=5000` | GET | Admin | 200, **clamped size=100** | Passed (DEF-014) |
| `/students/me` | GET | Student | 200 own profile | Passed |
| `/students/me` | GET | Admin | 404 no profile | Passed |
| `/students/{otherId}` | GET | Student | 403 IDOR blocked | Passed |
| `/programs` `/faculties` `/campuses` `/departments` | GET | Authenticated | 200 | Passed |
| `/lecturers` | GET | Admin | 200 | Passed |
| `/lecturers` | GET | Lecturer | 403 (no LECTURER_READ) | Passed |

## Dashboard / Governance / Documents

| Endpoint | Method | Role | Actual | Result |
|---|---|---|---|---|
| `/dashboard/executive` | GET | Admin/Registrar/Finance | 200 live counts | Passed |
| `/dashboard/executive` | GET | Lecturer/Student/Admission | 403 | Passed |
| `/governance/data-quality/run` | POST | Admin | 200 findingsCreated | Passed |
| `/governance/data-quality/summary` | GET | Admin | 200 | Passed |
| `/documents` upload text/plain | POST | Admin/Student | 200 PENDING_REVIEW | Passed |
| `/documents` bad MIME | POST | Admin | 400 unsupported type | Passed |
| `/documents/{id}/approve` | POST | Student | 403 | Passed |
| `/documents/{id}/approve` | POST | Admin | 200 APPROVED | Passed |
| `/documents/{id}/download` | GET | Owner student | 200 | Passed |
| `/documents/{id}/download` | GET | Other student→admin doc | 403 | Passed |

## Error / edge cases (continuation)

| Endpoint | Case | Actual | Result |
|---|---|---|---|
| `/students/not-a-uuid` | Invalid path type | **400** Invalid value for 'id' | Passed (DEF-016) |
| `/auth/login` | Malformed email | **400** Validation failed | Passed |
| `/documents/{missing}/delete` | Missing resource | **404** | Passed |
| `/api-docs` | OpenAPI JSON | **200** | Passed |
| `/swagger-ui/index.html` | UI | **200** | Passed |
| Auditor `POST .../approve` | Read-only role | **403** | Passed |
| Auditor `POST .../data-quality/run` | Read-only role | **403** | Passed |

## Missing module APIs

| Endpoint | Actual | Result |
|---|---|---|
| `/api/v1/admissions` | 404 | Not Implemented |
| `/api/v1/courses` | 404 | Not Implemented |
| `/api/v1/grades` | 404 | Not Implemented |
| `/api/v1/finance/accounts` | 404 | Not Implemented |
