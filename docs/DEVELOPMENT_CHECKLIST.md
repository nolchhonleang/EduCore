# EduCore Development Checklist

## Phase 1 – Foundation
- [x] Workspace inspection
- [x] Monorepo scaffold (backend + frontend)
- [x] Docker Compose (Postgres, Redis, RabbitMQ, MinIO, Mailpit)
- [x] Coding/architecture baseline
- [x] Design tokens + app shell started

## Phase 2 – Security & Database
- [x] Identity schema (users, roles, permissions, refresh tokens, audit)
- [x] University org schema + demo seed
- [x] JWT auth + refresh rotation
- [x] RBAC permissions seeded for core roles
- [x] Login history + account lockout
- [ ] Password reset email flow
- [x] Activity feed from audit logs (admin/auditor)
- [x] Global search + command palette (Ctrl+K)
- [ ] Full audit write interceptor on all mutating APIs

## Phase 3 – University Core
- [x] Campuses / faculties / departments / programs APIs
- [x] Students + lecturers list/detail APIs
- [x] Executive dashboard from live counts
- [x] Frontend portals for dashboard/students/org catalogs
- [x] Student create/update workflows
- [ ] Academic year / semester admin UI

## Phase 4+ – Remaining modules
- [x] Admissions lifecycle (create / review / decide + audit)
- [ ] Curriculum / courses / enrollment / timetable / attendance
- [ ] Exams / GPA / transcripts / LMS
- [ ] Finance / scholarships
- [ ] HR / payroll / library / research / facilities / alumni / helpdesk
- [ ] Full EN/KM localization coverage
- [ ] Automated unit/integration/E2E suites

## Phase 2 audit (2026-12-09)
- [x] System inventory + live API RBAC tests
- [x] Critical IDOR fix on student detail
- [x] Dashboard permission tightening
- [x] Frontend permission routes + student profile
- [x] Audit reports in `docs/audit/`
- [ ] Full module implementation / E2E workflows
- [ ] Browser responsive + Playwright suite

## Data governance & documents
- [x] Ownership policies matrix (seed + API + docs)
- [x] Data quality scans (no auto-merge by name) + admin UI
- [x] Record change history + audit APIs
- [x] Document lifecycle (upload/validate/store/version/approve/access logs/soft delete)
- [x] Private authenticated downloads (no public file URLs)
- [x] Backup/restore runbook + verified disposable restore test
- [ ] Grade/finance correction workflows wired end-to-end when those modules land
- [ ] Production WAL archiving / tighter RPO

## Honest status
EduCore is **in active foundation + core university delivery**. Auth, org data, SIS read APIs, governance/document foundations, and the first professional UI shell are implemented and wired. Most enterprise modules remain to be built in subsequent phases. See `docs/audit/FINAL_COMPLETION_REPORT.md` and `docs/governance/`.
