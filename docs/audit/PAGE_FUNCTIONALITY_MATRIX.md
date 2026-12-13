# Page Functionality Matrix (Phase 5)

Statuses: Passed | Failed | Partially Passed | Not Implemented | Not Tested | Blocked

| Route | Expected | Actual | Method | Result | Defect |
|---|---|---|---|---|---|
| `/login` | Authenticate demo users | Login + JWT | API + browser | Passed | — |
| `/app` | Redirect to workspace | HomeRedirect | Code + browser | Passed | — |
| `/app/workspace` | Role journey + shortcuts | Renders | Browser | Passed | — |
| `/app/dashboard` | Live KPIs only | Live counts (students 2, lecturers 1, programs 3) | Browser CDP + API | Passed | — |
| `/app/my-profile` | Own student profile | `/students/me` | API (student) | Passed | — |
| `/app/lecturer-workspace` | Teaching shell + live roster | Live students/programs; schedule empty/planned | Code + API | Passed | — |
| `/app/admissions` | Honest empty admissions shell | Tabs/actions disabled; empty queue | Browser | Partially Passed | Product APIs NI |
| `/app/students` | Search + pagination | Live table | Browser + API | Passed | — |
| `/app/students/:id` | Staff detail / self only | Staff 200; student IDOR 403 | API | Passed | — |
| `/app/faculties` | Catalog cards | Live | API + FE perm fix | Passed | DEF-013 |
| `/app/programs` | Catalog table | Live | API + FE perm fix | Passed | DEF-013 |
| `/app/lecturers` | Staff lecturer list | 200 staff; lecturer role 403 (no LECTURER_READ) | API | Passed | — |
| `/app/documents` | List/upload/approve/download | Ownership + MIME checks | API + FE upload fix | Passed | DEF-012 |
| `/app/data-quality` | Scan/summary/resolve | Run → findings | API | Passed | — |
| `/app/finance` | Honest placeholder | Placeholder | Code | Not Implemented | — |
| `/app/library` | Honest placeholder | Placeholder | Code | Not Implemented | — |
| `/app/access-denied` | Clear denial | Renders | Code | Passed | — |
| Global search | Search records | Disabled + coming soon | Browser | Not Implemented | DEF-004 |

## Interaction notes

- Admissions approve/reject buttons: **intentionally disabled** (no backend).
- Lecturer attendance/grade buttons: **intentionally disabled**.
- Search Ctrl+K: disabled affordance.
- Theme + EN/KM toggles: present (browser showed KM UI).
