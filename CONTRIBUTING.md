# Contributing to EduCore

Thank you for helping improve EduCore. This project is a modular campus operating system (Spring Boot + React). Keep changes focused, tested, and aligned with live APIs — not mock institutional statistics.

## Ground rules

1. Prefer extending an existing domain package (`identity`, `university`, `school`, `admissions`, …) over inventing a new microservice.
2. Schema changes require a new Flyway migration under `backend/src/main/resources/db/migration`. Do not rely on `ddl-auto=update` for shared environments.
3. Every new API endpoint must declare `@PreAuthorize` (or an equivalent method-security check). UI hiding is not authorization.
4. Wire frontend pages to real `/api/v1` endpoints. Do not ship hardcoded campus metrics.
5. Keep English and Khmer (`frontend/src/i18n/index.ts`) keys in sync when adding user-visible copy.
6. Do not commit secrets, production JWT keys, personal data, or real student records.

## Local setup

Follow the Quick start in [README.md](README.md). Typical contributor loop:

```bash
# Infra
docker compose up -d postgres

# API (Java 21 + Maven, or Docker Maven image)
cd backend && mvn spring-boot:run

# SPA
cd frontend && npm ci && npm run dev
```

## Before opening a pull request

- [ ] `cd frontend && npm run build` succeeds (`tsc -b && vite build`)
- [ ] Backend unit tests pass: `cd backend && mvn -B test` (or Docker Maven equivalent)
- [ ] Manual smoke: login, open workspace/dashboard, hit one write path you changed
- [ ] Update [CHANGELOG.md](CHANGELOG.md) under **Unreleased** when behavior changes
- [ ] Update docs if you changed setup, env vars, or API contracts

## Code style

- **Backend:** Java 21, Spring Boot conventions, constructor injection, `ApiResponse` envelopes
- **Frontend:** TypeScript strict mode, functional React components, TanStack Query for server state
- Prefer small, reviewable PRs over large rewrites

## Security reports

Do not file public issues for vulnerabilities that could expose student, employee, financial, or examination data. See [SECURITY.md](SECURITY.md).

## License

By contributing, you agree that your contributions are licensed under the MIT License (copyright holder: **Nol Chhonleang**).
