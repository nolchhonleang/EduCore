# Advanced Features Verification (2026-12-11)

## Stack
- API: `http://127.0.0.1:8080` (Docker `educore-api`, profile `local`)
- FE: `http://127.0.0.1:5173` (Vite proxy → `:8080`)
- DB: Flyway at **V8** (`admission_applications` + search/activity indexes)

## Remote API probes
| Check | Result |
|-------|--------|
| Auth login / me / refresh / bad password | PASS |
| Core reads (students, faculties, programs, docs, DQ) | PASS |
| RBAC student deny on dashboard / admissions / activity | PASS |
| `GET /api/v1/search?q=` | PASS |
| `GET /api/v1/activity` | PASS |
| Admissions stats/list/create/decide | PASS |
| Student create + PATCH | PASS |
| Dashboard `newApplicants` live from admissions pipeline | PASS (`pending + under_review`) |

## Browser
- Live Admissions queue with tabs/stats/create/decide UI
- Command palette (Ctrl+K / search button) returns students + documents
- Activity nav item visible for audit-capable roles
- Vite proxy corrected: default target `http://localhost:8080`

## Notes
- Finance / library / courses remain honest placeholders
- Demo password unchanged: `EduCore@2026!`
