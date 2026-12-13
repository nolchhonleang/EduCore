# Module Functionality Matrix

Status values: Passed | Failed | Partially Passed | Not Implemented | Not Tested

| Module | Page / Feature | Expected | Actual | Result | Defect | Fix | Retest |
|--------|----------------|----------|--------|--------|--------|-----|--------|
| Auth | Login | Issue JWT + user | Works for demo accounts | Passed | — | — | Passed |
| Auth | Logout | Revoke refresh | Endpoint present | Partially Passed | Limited FE coverage | — | Not Tested (browser) |
| Auth | Bad password | Reject | Rejected | Passed | — | — | Passed |
| Auth | Unauthenticated API | 401/403 | 403 on students | Passed | — | — | Passed |
| Auth | Password reset | Email reset | Missing | Not Implemented | — | — | — |
| RBAC | Student IDOR | Deny other student | Was allowed; now 403 | Passed | DEF-001 | Ownership check | Passed (403) |
| RBAC | Executive dash | Report roles only | Tightened | Passed | DEF-002 | PreAuthorize | Passed |
| Dashboard | Live metrics | DB aggregates | Live counts | Passed | — | — | Passed |
| SIS | Student list | Paginated live data | Works for staff | Passed | — | — | Passed |
| SIS | Student detail | Staff read | Works | Passed | — | — | Passed |
| SIS | My profile | Student self | `/students/me` + page | Passed | DEF-001 | Added | Passed |
| SIS | Create/update student | CRUD | Read-only APIs | Not Implemented | — | — | — |
| Org | Faculties/programs | List live | Works | Passed | — | — | Passed |
| Org | Lecturers list | Staff read | Works | Passed | — | — | Passed |
| FE Nav | Permission visibility | Hide unauthorized | Implemented | Passed | DEF-003 | PermissionRoute | Build Passed |
| FE | Global search | Search records | Disabled stub | Not Implemented | DEF-004 | Disabled control | — |
| Admission | Full lifecycle | Workflow | No code | Not Implemented | — | — | — |
| Courses / Curriculum | Full module | Workflow | No code | Not Implemented | — | — | — |
| Enrollment | Registration rules | Workflow | No code | Not Implemented | — | — | — |
| Timetable | Schedules | Workflow | No code | Not Implemented | — | — | — |
| Attendance | Records | Workflow | No code | Not Implemented | — | — | — |
| Exams / Grades | Lifecycle | Workflow | No code | Not Implemented | — | — | — |
| GPA / Transcripts | Calculations | Workflow | No code | Not Implemented | — | — | — |
| LMS | Content/assignments | Workflow | No code | Not Implemented | — | — | — |
| Finance | Billing/payments | Workflow | Placeholder page only | Not Implemented | — | — | — |
| Scholarships | Aid workflows | Workflow | No code | Not Implemented | — | — | — |
| HR / Payroll | Staff workflows | Workflow | No code | Not Implemented | — | — | — |
| Library | Borrow/return | Workflow | Placeholder page only | Not Implemented | — | — | — |
| Research / Facilities | Ops | Workflow | No code | Not Implemented | — | — | — |
| Alumni / Helpdesk | Ops | Workflow | No code | Not Implemented | — | — | — |
| Documents | Upload/approve/download + ownership | Secure lifecycle | Verified Phase 5 (MIME, IDOR, approve) | Passed | DEF-012/015 | FE FormData + upload UI | Passed |
| Admissions UI | Premium queue shell | Honest empty/disabled | Browser | Partially Passed | DEF-007 | Shell only | — |
| Helpdesk permission seed | HELPDESK_MANAGE grants | Was broken casing | Fixed V6 | Passed | DEF-006 | Flyway V6 | Passed |
| Notifications / Analytics exports | Ops | Workflow | No code | Not Implemented | — | — | — |
