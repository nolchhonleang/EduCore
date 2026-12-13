# Defect Tracker

| ID | Severity | Area | Description | Status | Fix | Retest |
|----|----------|------|-------------|--------|-----|--------|
| DEF-001 | CRITICAL | Security/SIS | Student IDOR on `GET /students/{id}` | Fixed | `StudentAccessService` + `/students/me` | Phase5: 403 cross-student |
| DEF-002 | HIGH | Security/Dashboard | Executive metrics via broad perms | Fixed | Report-permission PreAuthorize | Phase5: lecturer 403 |
| DEF-003 | HIGH | Frontend | Direct URL accessed restricted pages | Fixed | `PermissionRoute` | Build/browser |
| DEF-004 | MEDIUM | Frontend | Global search dead control | Fixed (honest) | Disabled + coming soon | Browser |
| DEF-005 | MEDIUM | Frontend | Login always → executive dashboard | Fixed | `/app` + `HomeRedirect` | Code |
| DEF-006 | MEDIUM | Seed/RBAC | `HELPDesk_MANAGE` vs `HELPDESK_MANAGE` broke IT/Student Affairs grants | **Fixed** | Flyway `V6__fix_helpdesk_permission_code.sql` | DB shows HELPDESK_MANAGE linked |
| DEF-007 | HIGH | Product scope | Most academic/finance modules not implemented | Open | Future phases | — |
| DEF-008 | MEDIUM | DevOps | Host port conflicts; jar volume lock on Windows | Open/mitigated | Docker network + stop-before-rebuild | Manual |
| DEF-009 | MEDIUM | QA | Limited E2E browser automation | Open | Manual + API matrices | Partial browser smoke |
| DEF-010 | LOW | Security | Dev JWT secret default in yaml | Open | Require env in prod | Docs |
| DEF-011 | MEDIUM | API | Missing routes returned HTTP 500 | Fixed | `GlobalExceptionHandler` → 404 | Phase5: admissions/courses 404 |
| DEF-012 | MEDIUM | Frontend/Docs | Multipart upload set `Content-Type` without boundary | **Fixed** | Axios interceptor clears Content-Type for FormData; DocumentsPage no longer forces header | Upload 200 admin+student |
| DEF-013 | MEDIUM | Frontend/RBAC | Students blocked from faculties/programs UI though API allows authenticated catalog | **Fixed** | `STUDENT_SELF` / `LECTURER_SELF` on routes + nav | Code |
| DEF-014 | MEDIUM | API | Unbounded pagination `size` | **Fixed** | `PageRequests` clamp max 100 | `size=5000` → returned 100 |
| DEF-015 | LOW | Frontend/Docs | DOCUMENT_SELF could not open upload UI | **Fixed** | `canUpload` includes DOCUMENT_SELF | Code |
| DEF-016 | HIGH | API | Invalid UUID path param returned HTTP 500 | **Fixed** | `MethodArgumentTypeMismatchException` → 400 in `GlobalExceptionHandler` | `/students/not-a-uuid` → **400** |
| DEF-017 | MEDIUM | QA/Seed | Most RBAC roles had no demo login accounts | **Fixed** | Flyway `V7__seed_additional_role_demo_users.sql` + password sync | 8 new accounts login 200 |
