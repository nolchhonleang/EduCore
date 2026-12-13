# Security Audit Report

## Authentication

| Control | Status | Evidence |
|---------|--------|----------|
| Password hashing (BCrypt) | Passed | DemoPasswordInitializer + login |
| JWT access tokens | Passed | Login response |
| Refresh rotation | Implemented | Code review; not fully abuse-tested |
| Account lockout | Implemented | Code path present; not load-tested |
| Secrets in repo | Risk mitigated | `.env.example` only; default JWT secret is **dev-only** |

## Authorization

| Test | Before | After |
|------|--------|-------|
| Student reads another student by UUID | 200 CRITICAL | **403** (DEF-001) |
| Student executive dashboard | 403/200 depending | **403** |
| Lecturer executive dashboard | 200 (via STUDENT_READ) | **403** (DEF-002) |
| Unauthenticated students list | 403 | 403 |
| FE URL bypass for finance/library/students | Possible | Guarded by `PermissionRoute` |

## Other notes

- CSRF disabled (stateless JWT API) — acceptable for Bearer-token SPA
- CORS restricted to localhost origins in config
- Stack traces not returned in API error body (generic message)
- Mail health indicator disabled in local profile (was causing 503)
- No rate limiting middleware yet (IMPROVEMENT)
- Dependency CVE scan not run this session (Not Tested)
