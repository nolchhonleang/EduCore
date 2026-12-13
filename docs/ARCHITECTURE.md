# EduCore Architecture

## Style

Modular monolith (Spring Boot) + React SPA.

```
frontend (Vite/React)  -->  REST /api/v1/*  -->  Spring Boot modules
                                              -->  PostgreSQL (Flyway)
                                              -->  Redis / RabbitMQ / MinIO (optional by profile)
```

## Backend packages (`com.educore`)

| Package | Responsibility |
|---------|----------------|
| `common` | API envelopes, exceptions, shared persistence |
| `config` | Security, OpenAPI, properties, demo helpers |
| `security` | JWT filter/service, `UserPrincipal` |
| `identity` | Users, roles, permissions, auth, avatars |
| `university` | Campuses, faculties, departments, programs, students, lecturers |
| `admissions` | Application queue and decisions |
| `school` | Courses, enrollment, timetable, attendance, grades, finance, library, helpdesk, HR reads |
| `documents` | Controlled document lifecycle (local storage default) |
| `governance` | Ownership policies, data quality, history |
| `dashboard` | Executive metrics from live aggregates |
| `search` / `activity` | Global search and audit activity feed |
| `audit` | Audit log persistence used across modules |

## Security model

- Stateless JWT access tokens (short-lived)
- Opaque refresh tokens stored hashed, rotated per use, family revocation on reuse
- Permission codes as Spring authorities (`hasAuthority('STUDENT_READ')`)
- Role codes also present as `ROLE_*`
- Account lockout after repeated failed logins
- CORS origins configurable via `CORS_ORIGINS` / `educore.security.cors.allowed-origins`

## Frontend

- Design tokens in CSS (`index.css` / Tailwind v4 `@theme`)
- Permission-gated routes (`ProtectedRoute`, `PermissionRoute`)
- Role-aware AppShell navigation + workspace journeys
- TanStack Query for server state
- i18n EN/KM (`src/i18n/index.ts`)
- Light/dark theme persistence
- Ctrl+K command palette + global search API

## Profiles

| Profile | Intent |
|---------|--------|
| `local` (default) | Laptop-friendly; excludes Redis/Rabbit/Mail auto-config |
| `docker` | Full compose wiring |
| `test` | H2 in-memory for unit tests |

## Data

Flyway migrations `V1`–`V10` cover identity, organization seed, governance/documents, admissions, school operations, and user avatars. Demo data is synthetic.
