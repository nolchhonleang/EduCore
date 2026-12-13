# EduCore User Experience Report

**Date:** 2026-12-10  
**Perspective:** Principal UX research + product design on the live EduCore app  
**Constraint:** Do not weaken validation, authorization, audit, or approvals

## Executive summary

Many requested journeys (course registration, timetable, attendance posting, grade submission, admissions queue, tuition posting) are **not implemented in backend/UI yet**. This review therefore:

1. Mapped each role journey against **actual** available screens.
2. Reduced navigation noise and dead ends for live users.
3. Added **My workspace** guided journeys that clearly separate **Available** vs **Planned** steps.
4. Improved search, access-denied feedback, login guidance, and breadcrumbs.

Invented academic/financial outcomes were intentionally avoided.

---

## UX findings (application-wide)

| Problem | Severity | Improvement |
|---|---|---|
| After login, users landed on role-specific pages without explaining what they can do next | High | Default landing → `/app/workspace` with role journey |
| Students saw Faculties/Programs admin catalogs (permission: open to all authenticated) | Medium | Nav + routes require staff/academic permissions |
| Denied routes silently bounced to `/app` (confusing loop) | Medium | Dedicated Access Denied page with return path |
| Student search fired on every keystroke | Medium | 300ms debounce + clearer search label/hint |
| Login demo accounts lacked role meaning | Medium | Role-oriented demo account guidance |
| Placeholder modules felt like broken pages | Medium | Honest journey notes + “what you can do now” |
| Breadcrumbs used raw path segments | Low | Translated crumb labels |
| Terminology mixed “dashboard” as the only home | Medium | “My workspace” as primary orientation |

---

## Journey validation matrix

Password for all synthetic accounts: `EduCore@2026!`

### STUDENT — `student@educore.local`

| Expected goal | Steps (before → after) | Usability problem | Implemented change | Verification |
|---|---|---|---|---|
| Login → understand studies | Login → (profile only) → now Login → Workspace → Profile | No guided next steps; admin menus visible | Workspace journey; hide org catalogs; profile embeds journey | Login lands on workspace; profile shows Available/Planned |
| Register for course | N/A | Module missing | Marked Planned (no fake UI) | Planned badge shown |
| Timetable / attendance / results / tuition | N/A | Modules missing | Marked Planned with honest copy | No invented data |

### LECTURER — `lecturer@educore.local`

| Expected goal | Steps | Problem | Change | Verification |
|---|---|---|---|---|
| Teach day-to-day | Previously dumped to Programs | No teaching home | Workspace journey + shortcuts to students/programs | Workspace lists Available student roster + Planned attendance/grades |
| Record attendance / grades | N/A | Missing modules | Planned steps retained approvals language | Planned only |

### REGISTRAR — `registrar@educore.local`

| Expected goal | Steps | Problem | Change | Verification |
|---|---|---|---|---|
| Admit → register → enroll → transcript | Only students/docs/programs live | Unclear what is ready | Workspace journey highlighting Students + Documents + Programs | Available actions open live pages |
| Review applications / enrollment / transcript | N/A | Missing | Planned steps | Honest planned status |

### FINANCE — `finance@educore.local`

| Expected goal | Steps | Problem | Change | Verification |
|---|---|---|---|---|
| Tuition → payments → reports | Finance route was empty placeholder | Felt broken | Journey + improved placeholder guidance; dashboard/students remain available via reporting/student read | Workspace + finance note explain scaffold |
| Update financial records | N/A | Missing | Not simulated | No fake balances |

### ADMINISTRATOR — `admin@educore.local`

| Expected goal | Steps | Problem | Change | Verification |
|---|---|---|---|---|
| Overview → structure → quality → docs | Possible but unguided | Too many equal-weight nav items | Workspace prioritizes dashboard, faculties, students, data quality, documents | Workspace shows Available steps with direct buttons |
| Manage permissions UI | N/A | Missing UI (RBAC already API-side) | Planned step; approvals preserved | Planned badge |

---

## Implemented product changes

1. **`/app/workspace`** — role-aware journey checklist + shortcuts  
2. **`HomeRedirect`** → workspace for all roles  
3. **`/app/access-denied`** — clear unauthorized feedback  
4. **Nav simplification** — students no longer see Faculties/Programs; library respects `LIBRARY_SELF`  
5. **Students search debounce** + clearer labels  
6. **Login** role-oriented demo account list  
7. **Placeholder modules** — journey-aware guidance, link back to workspace  
8. **Student profile** embeds student journey panel  
9. **Breadcrumb i18n labels**

Authorization, document approval, and data-quality resolve permissions were not loosened.

---

## Remaining usability debt

1. Build real enrollment, timetable, attendance, grading, admissions, and finance posting UIs.  
2. Command palette / global search still disabled.  
3. Lecturer “today’s schedule” needs timetable APIs.  
4. Permissions admin console still planned.  
5. Khmer journey copy may need native editorial polish.

---

## Verdict

EduCore is now easier to **learn and orient** for current live capabilities, with honest guidance for unfinished journeys. Daily efficiency for full academic/finance operations still depends on completing those backend modules — not on fake shortcuts.
