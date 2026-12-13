# Business Logic Test Report (Phase 5)

Only rules that exist in code were executed. Unimplemented domains are **Not Implemented**, not Passed.

| Domain | Rule | Expected | Actual | Result |
|---|---|---|---|---|
| Auth | Invalid credentials rejected | 401 | 401 | Passed |
| Auth | Refresh rotation / reuse detection | Reuse fails | 401 reuse detected | Passed |
| Auth | Change password requires current | Reject wrong current | 401 | Passed |
| SIS | Student cannot read other student | 403 | 403 | Passed |
| SIS | Student can read own `/me` | 200 | 200 | Passed |
| SIS | Staff with STUDENT_READ can list | 200 | 200 | Passed |
| Documents | Owner-only for DOCUMENT_SELF | Cross-doc 403 | 403 | Passed |
| Documents | MIME allow-list | Reject exe MIME | 400 | Passed |
| Documents | Approval requires DOCUMENT_MANAGE | Student 403 / Admin 200 | Matched | Passed |
| Documents | Download only APPROVED for self | After approve → 200 | 200 | Passed |
| Pagination | Max page size | Clamp ≤100 | size=100 for request 5000 | Passed |
| Dashboard | Report permissions only | Lecturer 403 | 403 | Passed |
| Data quality | Scan creates findings | findingsCreated ≥0 | 1 (STUDENT_MISSING_REQUIRED) | Passed |
| Admissions lifecycle | Status transitions | Backend workflow | No API | Not Implemented |
| Enrollment / capacity / prereqs | Eligibility rules | — | No API | Not Implemented |
| Attendance | Duplicate prevention | — | No API | Not Implemented |
| Grades / GPA / transcript | Score ranges & GPA math | — | No API | Not Implemented |
| Finance tuition / payments | Ledger consistency | — | No API | Not Implemented |
| Library fines | Overdue calc | — | No API | Not Implemented |
| HR / payroll | Payslip accuracy | — | No API | Not Implemented |
