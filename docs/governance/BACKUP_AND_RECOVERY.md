# EduCore Backup and Recovery

## Scope

Protected assets:

- PostgreSQL database (`educore`) — authoritative business and governance data
- Document binary store (`educore.storage.local-path`, default `./data/documents`)
- Application configuration secrets (not stored in git)

## Recovery objectives (development / campus pilot)

| Objective | Target | Rationale |
|---|---|---|
| RPO (Recovery Point Objective) | ≤ 24 hours | Daily logical dumps are sufficient for pilot environments |
| RTO (Recovery Time Objective) | ≤ 4 hours | Restore DB + document store + restart API |

Production campuses should tighten RPO/RTO with continuous WAL archiving and tested failover.

## Backup procedure (Docker Postgres)

Use the helper script:

```powershell
powershell -ExecutionPolicy Bypass -File ./scripts/backup-postgres.ps1
```

Or manually:

```bash
mkdir -p backups
docker exec educore-postgres pg_dump -U educore -d educore -Fc -f /tmp/educore.dump
docker cp educore-postgres:/tmp/educore.dump ./backups/educore-$(date +%Y%m%d-%H%M%S).dump
```

Also copy the document store directory used by the API container/host.

## Restore procedure (controlled development)

1. Stop the API container (`educore-api` / `educore-backend`).
2. Restore into a **non-production** database or a disposable volume.
3. Example restore:

```bash
docker cp ./backups/educore-YYYYMMDD.dump educore-postgres:/tmp/restore.dump
docker exec -e PGPASSWORD=educore educore-postgres \
  pg_restore -U educore -d educore --clean --if-exists /tmp/restore.dump
```

4. Restore document files to the configured storage path.
5. Start the API and verify:
   - `GET /actuator/health`
   - Login
   - `GET /api/v1/governance/ownership-policies`
   - Document list/download for a known synthetic file

## Verification checklist

- [ ] Dump file created and non-empty
- [ ] Restore completes without fatal errors
- [ ] Flyway schema version matches expected (`V5`+)
- [ ] Ownership policies and document categories present
- [ ] Audit / quality tables readable
- [ ] Document download works after binary restore

## Notes

- Never run destructive restore against a live production database without an approved change window.
- Audit and record-change history tables must be included in dumps; they are not rebuildable after the fact.
- Prefer `custom` format (`-Fc`) for selective restore and compression.
