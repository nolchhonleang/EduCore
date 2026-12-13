# Security Verification Report (Phase 5)

## Findings verified / fixed

| ID | Severity | Finding | Status |
|---|---|---|---|
| DEF-001 | Critical | Student IDOR | Remains fixed (retested 403) |
| DEF-002 | High | Dashboard over-permission | Remains fixed (lecturer 403) |
| DEF-006 | Low→Medium | `HELPDesk_MANAGE` casing broke role grants | **Fixed (V6)** |
| DEF-010 | Low | Dev JWT secret default in yaml | Open (dev only; prod must use env) |
| DEF-012 | Medium | FormData forced Content-Type could break uploads | **Fixed (FE interceptor)** |
| DEF-014 | Medium | Unbounded `size` query risk | **Fixed (`PageRequests` clamp)** |
| DEF-016 | High | Invalid UUID path → HTTP 500 | **Fixed (400 mapping)** |

## Controls verified

| Control | Result |
|---|---|
| JWT required for protected APIs | Passed |
| Method security (`@PreAuthorize`) | Passed |
| Password hashing (BCrypt) + wrong password | Passed |
| Refresh rotation + reuse detection | Passed |
| CORS allows localhost + 127.0.0.1 Vite origins | Passed (prior fix still working) |
| Document MIME allow-list | Passed |
| Document ownership for DOCUMENT_SELF | Passed |
| Student IDOR prevention | Passed |
| Generic 500 message (no stack to client) | Passed (`GlobalExceptionHandler`) |
| Missing routes → 404 not 500 | Passed |

## Residual risks / open

- CSRF disabled (stateless JWT API — acceptable with Bearer tokens; document for cookie auth if ever added)
- Swagger UI permitted without auth in SecurityConfig (dev convenience)
- No automated security regression suite beyond unit IDOR tests
- Secrets must not be committed for production (`JWT_SECRET` via env)

## Synthetic-only testing

No real student/finance PII used.
