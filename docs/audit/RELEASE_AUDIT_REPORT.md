# EduCore Release Audit Report

**Dates:** 2026-12-11 (initial) · **2026-12-13 (full re-audit)**  
**Auditor role:** Senior full-stack / QA / security / release preparation  
**Author attribution:** Nol Chhonleang ([github.com/nolchhonleang](https://github.com/nolchhonleang))  
**Status recommendation:** **READY TO PUSH** (with documented limitations)

---

## A. Project overview

EduCore is a modular university campus OS: Spring Boot 3.4 / Java 21 API + React 19 SPA + PostgreSQL/Flyway. It provides JWT RBAC, SIS, admissions, documents, governance, executive dashboards, and live read modules for academic/campus services.

### Main improvements (this release prep)

- Fixed frontend production build (duplicate i18n keys)
- Fixed mobile sidebar drawer positioning
- Scoped demo password synchronizer to `local`/`docker`
- Wired `CORS_ORIGINS`; removed public SPA `/actuator` proxy
- Login no longer prefills credentials; language switcher no longer reset by `/me`
- Removed unused `date-fns`; cleaned stale/misleading Khmer placeholder i18n
- Professional README, LICENSE (MIT © Nol Chhonleang), CONTRIBUTING, SECURITY, CHANGELOG, `.env.example`
- Fresh screenshots under `docs/screenshots/` (re-captured 2026-12-13)

---

## B. Issues found and fixed

| Issue | Severity | Root cause | Fix | Retest |
|-------|----------|------------|-----|--------|
| `npm run build` failed | Critical | Duplicate i18n keys | Removed duplicates | Build PASS (12/13) |
| Mobile drawer not fixed | High | CSS `position: relative` override | Removed | Responsive PASS |
| Demo passwords all profiles | High | Unconditional runner | `@Profile(local,docker)` | Code scoped |
| CORS env unused | Medium | YAML list not env-bound | `CORS_ORIGINS` + split | Binding OK |
| Login password prefill | Medium | Demo defaults | Empty form defaults | UI PASS |
| Language snap-back | Medium | `/me` applied locale always | Apply on login only | UI PASS |
| SPA proxied `/actuator` | Medium | nginx.conf | Removed proxy | Config PASS |
| Stale KM “not live yet” copy | Low | Leftover placeholder strings | Removed/updated | Build PASS |
| Decide API test 400 | Informational | Wrong JSON field names in smoke script | Used `status`/`decisionReason` | Decide PASS |

### Remaining accepted risks

- Swagger publicly open (demo)
- Tokens in `localStorage`
- Thin automated tests (7 unit tests; no Playwright)
- School-ops / finance / library / HR UIs primarily read-only
- Default compose secrets for local demo only

---

## C. QA results (2026-12-13)

### Functional / integration (executed)

- Stack: Postgres healthy, API UP, Vite `:5173` = 200
- Login admin OK; bad password → 401
- **31/31** authenticated GET smoke endpoints OK (auth, dashboard, SIS, admissions, academic ops, finance, library, helpdesk, HR, documents, governance, activity, search)
- Admissions **create** + **decide (APPROVED)** OK
- RBAC: student role **403** on `/students` list; **OK** on `/students/me`
- UI pages: login, workspace, dashboard, students, admissions, finance, mobile workspace

### Regression

- Frontend production build PASS
- Backend unit tests: **7 run, 0 fail**
- Screenshots refreshed to current running app

### Responsive

- Mobile 390×844 workspace captured; hamburger shell present; no critical overflow observed in prior CDP audit

---

## D. Security results

| Finding | Severity | Action |
|---------|----------|--------|
| Demo password initializer always on | High | Fixed (profile-scoped) |
| Default JWT/DB secrets in compose | Medium | Documented; rotate for real deploy |
| Swagger permitAll | Medium | Documented |
| Tokens in localStorage | Medium | Documented |
| Login credential prefill | Medium | Fixed |
| Actuator via SPA host | Medium | Fixed (nginx) |
| `npm audit` (prod) | Informational | **0 vulnerabilities** |
| `backend/data/` & `backups/` present locally | Low | Covered by `.gitignore` |

---

## E. Documentation results

| Artifact | Status |
|----------|--------|
| README.md | Professional, screenshots embedded, author links |
| LICENSE | MIT © 2026 Nol Chhonleang (**confirm before public push**) |
| CONTRIBUTING / SECURITY / CHANGELOG | Present |
| .env.example / .gitignore | Present and hardened |
| docs/screenshots/01–07 | Re-captured 2026-12-13 |

---

## F. Validation table

| Check | Status | Details |
|-------|--------|---------|
| Project startup | **PASS** | API `:8080` UP, FE `:5173` 200, Postgres healthy |
| Dependency installation | **PASS** | Existing lockfile/`node_modules`; Docker Maven |
| Linting | **BLOCKED** | No ESLint/Prettier scripts in repo |
| Type checking | **PASS** | `tsc -b` via `npm run build` |
| Unit tests | **PASS** | 7 tests, 0 failures |
| Integration tests | **PASS** (manual) | 31 API GETs + admissions write + RBAC |
| End-to-end tests | **BLOCKED** | No Playwright/Cypress suite |
| Production build | **PASS** | Frontend Vite build exit 0 |
| Security review | **PASS** (with findings) | Critical/high demo risks mitigated or documented |
| Responsive UI | **PASS** | Desktop + mobile screenshots |
| Documentation | **PASS** | README + supporting docs + screenshots |

---

## G. GitHub readiness

### READY TO PUSH

No unresolved critical/high release blockers for a **public portfolio/demo** repository, provided:

1. Confirm MIT license © **Nol Chhonleang**
2. First commit excludes `.env`, `backend/data/`, `backups/`, secrets
3. Apply README topics on GitHub
4. Explicitly authorize `git commit` / `git push` (not performed)

### Suggested repository metadata

- **Name:** EduCore  
- **Description:** Smart university campus OS — Spring Boot, React, PostgreSQL, JWT RBAC, EN/KM  
- **Topics:** `educore` `university-management-system` `campus-os` `spring-boot` `react` `typescript` `postgresql` `jwt` `rbac` `docker-compose` `i18n` `khmer`
