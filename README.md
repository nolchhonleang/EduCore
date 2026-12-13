# EduCore

**Smart University Management & Digital Campus OS**

[![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?logo=githubactions&logoColor=white)](.github/workflows/ci.yml)
[![Java](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)](backend/pom.xml)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4-6DB33F?logo=springboot&logoColor=white)](backend/pom.xml)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](frontend/package.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> One platform for the people who run campus — admissions, academics, student records, finance visibility, documents, and governance.

EduCore is an open, modular **university campus operating system**: a Spring Boot API + React SPA that keeps teaching, student information, and campus services connected under real role-based access control. It is designed as a **portfolio-ready demonstration** of enterprise campus software engineering — not an AI product and not a production SaaS by default.

**Author:** [Nol Chhonleang](https://github.com/nolchhonleang)

---

## Why EduCore

Universities often run separate tools for SIS, admissions, finance views, and document control. EduCore demonstrates how a **modular monolith** can:

- Authenticate staff and students with JWT + permission-based RBAC
- Expose live institutional data (not hardcoded dashboard vanity metrics)
- Guide each role through a clear workspace journey
- Keep audited decisions (admissions approve/reject, student edits, document approvals)
- Support English and Khmer UI from day one

## Features

| Area | What works today |
|------|------------------|
| Identity | Login, refresh rotation, logout, lockout, profile/password/avatar self-service |
| Organization | Campuses, faculties, departments, programs, lecturers |
| Students | Searchable SIS list, create/update (audited), student self-profile |
| Admissions | Live queue — create, filter, approve/reject with audit trail |
| Academic ops | Courses, offerings, enrollment, timetable, attendance, grades (**read/live data**) |
| Campus services | Finance accounts/invoices/payments, library, helpdesk, HR directory (**read/live data**) |
| Documents | Upload, version, approve, download, access logs |
| Governance | Ownership policies, data-quality scans/findings, activity feed |
| UX | Role workspace, executive dashboard + charts, Ctrl+K search, EN/KM, light/dark, responsive shell |

### Honest limitations

- School-ops and finance/library/helpdesk/HR UIs are primarily **read-only** (lists + stats). Full transactional write workflows are still roadmap items.
- Password-reset email is not implemented.
- Automated coverage is unit-level; Playwright E2E is not shipped yet.
- Default compose/demo secrets are for **local demonstration only**.

---

## Screenshots

Captured from the running local app (synthetic demo data).

### Sign in

![EduCore login](docs/screenshots/01-login.png)

### Role workspace

![My workspace](docs/screenshots/02-workspace.png)

### Executive dashboard

![Dashboard with live metrics](docs/screenshots/03-dashboard.png)

### Students

![Students directory](docs/screenshots/04-students.png)

### Admissions queue

![Admissions](docs/screenshots/05-admissions.png)

### Finance overview

![Finance](docs/screenshots/06-finance.png)

### Mobile workspace

![Mobile workspace](docs/screenshots/07-workspace-mobile.png)

---

## Technology stack

| Layer | Stack |
|-------|--------|
| Backend | Java 21, Spring Boot 3.4, Spring Security, JPA, Flyway, springdoc OpenAPI |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, TanStack Query, Recharts, i18next |
| Database | PostgreSQL 16 |
| Infra | Docker Compose (Postgres, Redis, RabbitMQ, MinIO, Mailpit) |

Optional Redis/RabbitMQ/Mail are excluded under the `local` profile so a laptop can run API + Postgres only.

---

## Architecture

```
Browser (React SPA :5173)
    │  /api  (Vite proxy) or VITE_API_URL
    ▼
Spring Boot API (:8080)  ── JWT + @PreAuthorize RBAC
    │
    ├── PostgreSQL (Flyway V1–V10)
    └── Optional: Redis / RabbitMQ / MinIO / Mail
```

Backend packages live under `com.educore` (`identity`, `university`, `admissions`, `school`, `documents`, `governance`, `dashboard`, `search`, `activity`, `security`).

More detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## Repository structure

```
EduCore/
├── backend/                 # Spring Boot API (Maven)
├── frontend/                # React SPA (Vite)
├── docs/                    # Architecture, governance, audit notes, screenshots
├── scripts/                 # Ops helpers (e.g. Postgres backup)
├── .github/workflows/       # CI (frontend build + backend tests)
├── docker-compose.yml
├── .env.example
├── CONTRIBUTING.md
├── SECURITY.md
├── CHANGELOG.md
├── LICENSE
└── README.md
```

---

## Prerequisites

- **Docker Desktop** (recommended for Postgres and full stack)
- **Node.js 22+** and npm (frontend)
- **Java 21** and **Maven 3.9+** *or* Docker image `maven:3.9.9-eclipse-temurin-21` (backend)
- Git

---

## Quick start (local)

### 1. Clone and configure

```bash
git clone https://github.com/nolchhonleang/EduCore.git
cd EduCore
cp .env.example .env   # optional overrides — never commit .env
```

### 2. Start PostgreSQL

```bash
docker compose up -d postgres
```

> Compose does **not** publish Postgres to the host by default (avoids port conflicts). The API container reaches it on the Docker network as `postgres:5432`.
>
> For host-side `mvn spring-boot:run`, uncomment the `ports` mapping in `docker-compose.yml` (for example `5435:5432`) and set `DB_PORT` accordingly. Default YAML expects `DB_PORT=5434` when published.

### 3. Run the API

**Option A — existing JAR on the Docker network** (common when host ports conflict):

```bash
docker run --rm -v "${PWD}/backend:/app" -w /app maven:3.9.9-eclipse-temurin-21 mvn -DskipTests package

docker run -d --name educore-api --network educore_default -p 8080:8080 \
  -e SPRING_PROFILES_ACTIVE=local \
  -e DB_HOST=postgres -e DB_PORT=5432 -e DB_NAME=educore -e DB_USER=educore -e DB_PASSWORD=educore \
  -v "${PWD}/backend/target/educore-api-0.1.0-SNAPSHOT.jar:/app/app.jar" \
  eclipse-temurin:21-jre-alpine java -jar /app/app.jar
```

**Option B — Maven on the host** (Postgres must be reachable on `DB_HOST`/`DB_PORT`):

```bash
cd backend
mvn spring-boot:run
```

- API: http://localhost:8080  
- Health: http://localhost:8080/actuator/health  
- Swagger UI: http://localhost:8080/swagger-ui.html  

### 4. Run the frontend

```bash
cd frontend
npm ci
npm run dev
```

- App: http://localhost:5173  
- Vite proxies `/api` → `http://localhost:8080` by default.

### Full stack Compose

```bash
docker compose up --build
```

- Frontend (nginx): http://localhost:3000  
- API: http://localhost:8080  

---

## Demo accounts

Synthetic identities for local exploration only.

**Shared password:** `EduCore@2026!`

| Email | Role focus |
|-------|------------|
| `admin@educore.local` | Super administrator |
| `uniadmin@educore.local` | University administrator |
| `registrar@educore.local` | Registrar / SIS |
| `dean@educore.local` | Dean |
| `depthead@educore.local` | Department head |
| `lecturer@educore.local` | Lecturer |
| `student@educore.local` | Student self-service |
| `admission@educore.local` | Admissions officer |
| `exam@educore.local` | Examination officer |
| `finance@educore.local` | Finance officer |
| `hr@educore.local` | HR officer |
| `librarian@educore.local` | Librarian |
| `research@educore.local` | Research administrator |
| `auditor@educore.local` | Auditor |

Demo password sync runs only on Spring profiles `local` and `docker`.

---

## API overview

Base path: `/api/v1`

| Area | Examples |
|------|----------|
| Auth | `POST /auth/login`, `POST /auth/refresh`, `GET/PATCH /auth/me`, avatar + change-password |
| University | `/campuses`, `/faculties`, `/programs`, `/students`, `/lecturers` |
| Admissions | `/admissions`, `/admissions/stats`, `/{id}/decide` |
| School ops | `/academic/stats`, `/courses`, `/enrollments`, `/finance/*`, `/library/*`, `/helpdesk/*`, `/hr/employees` |
| Documents | `/documents` (multipart upload, approve, download) |
| Governance | `/governance/data-quality/*`, ownership policies, history |
| Dashboard / UX | `/dashboard/executive`, `/search`, `/activity` |

All non-public routes require `Authorization: Bearer <accessToken>`. Permissions are enforced with `@PreAuthorize`.

Interactive docs: `/swagger-ui.html`.

---

## Build & test

```bash
# Frontend typecheck + production build
cd frontend && npm ci && npm run build

# Backend unit tests (7 tests as of 0.1.0)
cd backend && mvn -B test
# or
docker run --rm -v "${PWD}/backend:/app" -w /app maven:3.9.9-eclipse-temurin-21 mvn -B test
```

CI runs the same checks on push/PR: [.github/workflows/ci.yml](.github/workflows/ci.yml).

There is currently **no** Playwright/Cypress suite in-repo (tracked as a roadmap item).

---

## Environment variables

See [.env.example](.env.example) for names and safe placeholders.

Critical for non-demo environments:

- `JWT_SECRET` — long random secret (≥ 32 characters)
- `DB_PASSWORD` / Rabbit / MinIO secrets
- `CORS_ORIGINS` — comma-separated allowed browser origins

---

## Troubleshooting

| Symptom | What to check |
|---------|----------------|
| API cannot connect to DB | Postgres healthy? Correct `DB_HOST`/`DB_PORT`? Host port published if using local Maven? |
| Login CORS error | Open the SPA via an allowed origin (`localhost:5173`) or set `CORS_ORIGINS` |
| Frontend 502 / empty API | Is API on `:8080`? Set `VITE_PROXY_TARGET` / `VITE_API_URL` if not |
| Port already allocated | Compose intentionally avoids publishing `5432`; change host mappings or stop conflicting containers |
| Demo login fails after profile change | Demo password initializer only runs for `local`/`docker` |

---

## Security considerations

- Do not commit `.env` or real credentials (see [.gitignore](.gitignore))
- Rotate JWT and database secrets before any shared deployment
- Treat Swagger as demo-open; lock it down for production
- Tokens in `localStorage` are convenient for SPAs but XSS-sensitive — harden CSP before production
- Report sensitive vulnerabilities privately — [SECURITY.md](SECURITY.md)

---

## Roadmap

- Transactional write UIs for enrollment, grades, finance postings, library loans
- Password-reset / email verification flows
- Broader automated tests (API integration + Playwright smoke)
- Production hardening: secret management, Swagger lockdown, observability
- Code-splitting the SPA bundle for faster first load

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Keep modules coherent, migrations explicit, and permissions enforced on every new endpoint.

## License

MIT © 2026 **Nol Chhonleang** — see [LICENSE](LICENSE).

> **Confirmation for release:** MIT is the intended permissive license for this portfolio project. Confirm before publishing if your organization requires a different license or additional notices for third-party assets.

Third-party libraries retain their own licenses (Spring, React, Tailwind, etc.).

## Author

**Nol Chhonleang**  
GitHub: [github.com/nolchhonleang](https://github.com/nolchhonleang)

---

## Suggested GitHub topics

`educore` · `university-management-system` · `campus-os` · `student-information-system` · `spring-boot` · `java-21` · `react` · `typescript` · `vite` · `postgresql` · `flyway` · `jwt` · `rbac` · `docker-compose` · `i18n` · `khmer`
