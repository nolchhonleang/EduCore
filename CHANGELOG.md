# Changelog

All notable changes to EduCore are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project aims to follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Fixed
- Duplicate i18n keys blocked production frontend builds (`searchStudents` / `studentSearchHint`)
- Mobile sidebar drawer positioning overridden by `.sidebar-shell { position: relative }`
- Header language switcher no longer reset by every `/auth/me` refresh
- CORS origins now honor comma-separated `CORS_ORIGINS` (docker-compose)

### Security
- Demo password synchronizer limited to `local` and `docker` Spring profiles
- Login form no longer pre-fills demo credentials
- Frontend nginx no longer proxies `/actuator` to the public SPA host

### Changed
- Responsive table wrappers and spacing on data-heavy pages
- README, LICENSE copyright holder, and supporting GitHub documentation refreshed for public release
- Removed stale Khmer placeholder i18n that incorrectly claimed admissions/finance modules were not live
- Screenshots refreshed against the running app (2026-12-13)

## [0.1.0-SNAPSHOT] — 2026-12-11

### Added
- Spring Boot 3.4 modular monolith with Flyway migrations V1–V10 (identity, organization, governance, admissions, school ops, avatars)
- JWT authentication with refresh-token rotation, lockout, and login history
- RBAC seed for university roles and permission matrix
- Live APIs: campuses, faculties, departments, programs, students, lecturers, admissions, documents, governance, search, activity
- School operations reads: courses, offerings, enrollment, timetable, attendance, grades, finance, library, helpdesk, HR
- Executive dashboard metrics and charts from live PostgreSQL aggregates
- React/Vite SPA with AppShell, EN/KM i18n, light/dark theme, Ctrl+K command palette
- Self-service account settings (profile, password, avatar)
- Docker Compose for Postgres/Redis/RabbitMQ/MinIO/Mailpit + API/frontend images
- CI workflow for frontend build and backend unit tests

### Known gaps
- School-ops modules are primarily read-only (lists/stats); full transactional write UIs are incomplete
- Password-reset email flow not implemented
- Automated test coverage is thin (unit only; no Playwright E2E suite yet)
- Production hardening (secret management, OpenTelemetry, Swagger lockdown) pending
