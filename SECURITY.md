# Security Policy

## Supported versions

| Version | Supported |
|---------|-----------|
| `0.1.x` (main) | Yes — active development |

EduCore is currently a **demonstration / portfolio** campus OS. Do not deploy the default demo configuration to production without rotating secrets, locking down Swagger, and completing a production hardening review.

## Reporting a vulnerability

Do **not** open a public GitHub issue for vulnerabilities that could expose student, employee, financial, examination, or authentication data.

Preferred contact for private disclosure:

- Author: **Nol Chhonleang**
- Use a private channel (email or GitHub Security Advisories once the repository is public)

Please include:

- Affected component (API path, UI page, or dependency)
- Steps to reproduce (local-only)
- Impact assessment
- Whether a fix is already known

## Security practices in this project

- Stateless JWT access tokens + rotating hashed refresh tokens
- Method-level RBAC via permission codes (`@PreAuthorize`)
- Account lockout after repeated failed logins
- BCrypt password hashing (strength 12)
- Document uploads stored outside the web root with access logging
- Actuator details limited; health is public, details authorized
- Demo password synchronizer runs only under `local` / `docker` profiles

## Known demo limitations (not production-ready defaults)

- Seeded demo accounts and a shared demo password (documented in README)
- Default JWT / DB / MinIO credentials in compose for local use only
- Swagger UI is publicly reachable in the default security config
- Access / refresh tokens are stored in `localStorage` (XSS-sensitive SPA pattern)
- Redis, RabbitMQ, and MinIO are optional infrastructure; document storage defaults to local disk

## Dependency hygiene

- Frontend: run `npm audit` in `frontend/`
- Backend: review Maven dependency updates with Spring Boot’s BOM

Rotate `JWT_SECRET`, database passwords, and object-storage keys before any shared environment.
