# EduCore Document Lifecycle

## Stages

1. **Categorize** — Choose a seeded category (`ADMISSION`, `STUDENT`, `ACADEMIC`, `FINANCIAL`, `HR`, `RESEARCH`) with retention days and approval flag.
2. **Upload** — Authenticated multipart upload to `POST /api/v1/documents`. Allowed types: PDF, PNG, JPEG, TXT, DOCX. Default max size: 25 MB.
3. **Validate** — Content-type allow-list and size checks reject unsafe uploads.
4. **Store** — Bytes written to private local storage (`educore.storage.local-path`). Keys are UUID-scoped and path-traversal safe. No public static URL mapping.
5. **Version** — Each upload creates `document_versions` with SHA-256 checksum, filename, size, and change note.
6. **Permission** — `DOCUMENT_MANAGE` / `SYSTEM_CONFIG` / `AUDIT_READ` for staff; `DOCUMENT_SELF` only for the owner’s documents.
7. **Approve** — Categories with `requires_approval=true` start as `PENDING_REVIEW`; staff approve/reject with reason.
8. **Expire** — Optional `expires_at`; retention days guide archival policy.
9. **Download** — Authorized stream via API; every download is written to `document_access_logs` and `audit_logs`.
10. **Retain / delete** — Soft delete sets `DELETED` + `deleted_at`; physical purge follows retention policy offline.

## Demo data

All uploads through the current API are marked synthetic (`is_synthetic=true`) for demonstration. They are not official university credentials.
