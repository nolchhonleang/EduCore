# Automated Test Report (Phase 5)

| Suite | Command | Result |
|---|---|---|
| Backend unit (`StudentAccessServiceTest`, `JwtServiceTest`, `PageRequestsTest`) | `docker run … maven:3.9.9-eclipse-temurin-21 mvn test` | Passed (exit 0) |
| Backend package | `mvn -DskipTests package` | Passed |
| Frontend typecheck + production build | `npm run build` (`tsc -b && vite build`) | Passed |
| API smoke / RBAC matrix | curl scripts against live API | Passed (see API report) |
| Browser smoke | cursor-ide-browser on dashboard/students/admissions | Passed (desktop) |
| E2E Playwright/Cypress suite | — | Not Implemented |

## Notes

- Mockito inline-mock agent warning appears under JDK 21; tests still pass.
- No failing tests were disabled to force green builds.
