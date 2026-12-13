# Database Integrity Report (Phase 5)

## Schema / migrations

| Check | Result |
|---|---|
| Flyway V1–V5 present | Passed |
| Flyway V6 `fix_helpdesk_permission_code` | Passed (installed, success=t) |
| Permission code after V6 | `HELPDESK_MANAGE`, `HELPDESK_SELF` |
| IT_SUPPORT / STUDENT_AFFAIRS role_permissions | Linked to `HELPDESK_MANAGE` |

## Constraints observed in behavior

| Check | Result |
|---|---|
| JWT login against users table | Passed |
| Student FK to user for `/students/me` | Passed |
| Document owner_user_id ownership filter | Passed |
| Soft-delete / status transitions on documents | Approve path verified |
| Refresh token family revoke on reuse | Passed |
| Unbounded page size prevention | Passed (application clamp) |

## Not stress-tested this phase

- Concurrent write races on documents
- Full FK graph for unimplemented modules
- Backup/restore drill (runbook exists under `docs/governance/`)

## Data policy

Only synthetic demo/fixture data used. No production personal data.
