export type JourneyStepStatus = 'available' | 'planned'

export type JourneyStep = {
  id: string
  labelKey: string
  descriptionKey: string
  status: JourneyStepStatus
  to?: string
  actionKey?: string
}

export type RoleJourney = {
  roleKey: string
  titleKey: string
  goalKey: string
  steps: JourneyStep[]
}

export function resolvePrimaryRole(roles: string[]): string {
  const priority = [
    'SUPER_ADMIN',
    'UNIVERSITY_ADMIN',
    'REGISTRAR',
    'FINANCE_OFFICER',
    'LECTURER',
    'ADMISSION_OFFICER',
    'AUDITOR',
    'STUDENT',
  ]
  for (const code of priority) {
    if (roles.includes(code)) return code
  }
  return roles[0] ?? 'USER'
}

export function journeyForRole(role: string): RoleJourney {
  switch (role) {
    case 'STUDENT':
      return {
        roleKey: 'STUDENT',
        titleKey: 'journeyStudentTitle',
        goalKey: 'journeyStudentGoal',
        steps: [
          { id: 'login', labelKey: 'journeyStepLogin', descriptionKey: 'journeyStepLoginDone', status: 'available', to: '/app/workspace', actionKey: 'openWorkspace' },
          { id: 'profile', labelKey: 'journeyStepStudentProfile', descriptionKey: 'journeyStepStudentProfileDesc', status: 'available', to: '/app/my-profile', actionKey: 'viewProfile' },
          { id: 'register', labelKey: 'journeyStepCourseRegister', descriptionKey: 'journeyStepEnrollmentLive', status: 'available', to: '/app/enrollment' },
          { id: 'timetable', labelKey: 'journeyStepTimetable', descriptionKey: 'journeyStepTimetableLive', status: 'available', to: '/app/timetable' },
          { id: 'attendance', labelKey: 'journeyStepAttendance', descriptionKey: 'journeyStepAttendanceLive', status: 'available', to: '/app/attendance' },
          { id: 'results', labelKey: 'journeyStepResults', descriptionKey: 'journeyStepResultsLive', status: 'available', to: '/app/grades' },
          { id: 'tuition', labelKey: 'journeyStepTuition', descriptionKey: 'journeyStepTuitionLive', status: 'available', to: '/app/finance' },
          { id: 'library', labelKey: 'library', descriptionKey: 'libraryLiveHint', status: 'available', to: '/app/library' },
          { id: 'helpdesk', labelKey: 'helpdesk', descriptionKey: 'helpdeskLiveHint', status: 'available', to: '/app/helpdesk' },
        ],
      }
    case 'LECTURER':
      return {
        roleKey: 'LECTURER',
        titleKey: 'journeyLecturerTitle',
        goalKey: 'journeyLecturerGoal',
        steps: [
          { id: 'login', labelKey: 'journeyStepLogin', descriptionKey: 'journeyStepLoginDone', status: 'available', to: '/app/workspace' },
          { id: 'workspace', labelKey: 'lecturerWorkspace', descriptionKey: 'lecturerWorkspaceHint', status: 'available', to: '/app/lecturer-workspace', actionKey: 'openLecturerWorkspace' },
          { id: 'schedule', labelKey: 'journeyStepTeachingSchedule', descriptionKey: 'journeyStepScheduleLive', status: 'available', to: '/app/timetable' },
          { id: 'courses', labelKey: 'courses', descriptionKey: 'coursesLiveHint', status: 'available', to: '/app/courses' },
          { id: 'students', labelKey: 'journeyStepOpenCourseStudents', descriptionKey: 'journeyStepStudentsAvailable', status: 'available', to: '/app/students', actionKey: 'viewStudents' },
          { id: 'attendance', labelKey: 'journeyStepRecordAttendance', descriptionKey: 'journeyStepAttendanceManageLive', status: 'available', to: '/app/attendance' },
          { id: 'grades', labelKey: 'journeyStepSubmitGrades', descriptionKey: 'journeyStepGradesLive', status: 'available', to: '/app/grades' },
          { id: 'helpdesk', labelKey: 'helpdesk', descriptionKey: 'helpdeskLiveHint', status: 'available', to: '/app/helpdesk' },
        ],
      }
    case 'REGISTRAR':
      return {
        roleKey: 'REGISTRAR',
        titleKey: 'journeyRegistrarTitle',
        goalKey: 'journeyRegistrarGoal',
        steps: [
          { id: 'login', labelKey: 'journeyStepLogin', descriptionKey: 'journeyStepLoginDone', status: 'available', to: '/app/workspace' },
          { id: 'applications', labelKey: 'journeyStepReviewApplications', descriptionKey: 'admissionsLiveHint', status: 'available', to: '/app/admissions', actionKey: 'openAdmissions' },
          { id: 'students', labelKey: 'journeyStepRegisterStudent', descriptionKey: 'journeyStepStudentsRoster', status: 'available', to: '/app/students', actionKey: 'manageStudents' },
          { id: 'programs', labelKey: 'journeyStepPrograms', descriptionKey: 'journeyStepProgramsDesc', status: 'available', to: '/app/programs', actionKey: 'viewPrograms' },
          { id: 'courses', labelKey: 'courses', descriptionKey: 'coursesLiveHint', status: 'available', to: '/app/courses' },
          { id: 'enrollment', labelKey: 'journeyStepEnrollment', descriptionKey: 'journeyStepEnrollmentManageLive', status: 'available', to: '/app/enrollment' },
          { id: 'documents', labelKey: 'journeyStepDocuments', descriptionKey: 'journeyStepDocumentsDesc', status: 'available', to: '/app/documents', actionKey: 'openDocuments' },
        ],
      }
    case 'ADMISSION_OFFICER':
      return {
        roleKey: 'ADMISSION_OFFICER',
        titleKey: 'journeyRegistrarTitle',
        goalKey: 'journeyRegistrarGoal',
        steps: [
          { id: 'login', labelKey: 'journeyStepLogin', descriptionKey: 'journeyStepLoginDone', status: 'available', to: '/app/workspace' },
          { id: 'applications', labelKey: 'journeyStepReviewApplications', descriptionKey: 'admissionsLiveHint', status: 'available', to: '/app/admissions', actionKey: 'openAdmissions' },
          { id: 'students', labelKey: 'journeyStepRegisterStudent', descriptionKey: 'journeyStepStudentsRoster', status: 'available', to: '/app/students', actionKey: 'manageStudents' },
          { id: 'documents', labelKey: 'journeyStepDocuments', descriptionKey: 'journeyStepDocumentsDesc', status: 'available', to: '/app/documents', actionKey: 'openDocuments' },
        ],
      }
    case 'FINANCE_OFFICER':
      return {
        roleKey: 'FINANCE_OFFICER',
        titleKey: 'journeyFinanceTitle',
        goalKey: 'journeyFinanceGoal',
        steps: [
          { id: 'login', labelKey: 'journeyStepLogin', descriptionKey: 'journeyStepLoginDone', status: 'available', to: '/app/workspace' },
          { id: 'overview', labelKey: 'journeyStepFinanceOverview', descriptionKey: 'journeyStepFinanceOverviewDesc', status: 'available', to: '/app/dashboard', actionKey: 'openDashboard' },
          { id: 'students', labelKey: 'journeyStepStudentAccounts', descriptionKey: 'journeyStepStudentAccountsDesc', status: 'available', to: '/app/students', actionKey: 'viewStudents' },
          { id: 'finance', labelKey: 'journeyStepTuitionRecords', descriptionKey: 'financeLiveHint', status: 'available', to: '/app/finance' },
          { id: 'payments', labelKey: 'journeyStepReviewPayments', descriptionKey: 'journeyStepPaymentsLive', status: 'available', to: '/app/finance' },
          { id: 'reports', labelKey: 'journeyStepFinanceReports', descriptionKey: 'journeyStepFinanceReportsLive', status: 'available', to: '/app/dashboard' },
        ],
      }
    case 'SUPER_ADMIN':
    case 'UNIVERSITY_ADMIN':
      return {
        roleKey: role,
        titleKey: 'journeyAdminTitle',
        goalKey: 'journeyAdminGoal',
        steps: [
          { id: 'login', labelKey: 'journeyStepLogin', descriptionKey: 'journeyStepLoginDone', status: 'available', to: '/app/workspace' },
          { id: 'overview', labelKey: 'journeyStepUniversityOverview', descriptionKey: 'journeyStepUniversityOverviewDesc', status: 'available', to: '/app/dashboard', actionKey: 'openDashboard' },
          { id: 'faculties', labelKey: 'journeyStepManageFaculties', descriptionKey: 'journeyStepFacultiesDesc', status: 'available', to: '/app/faculties', actionKey: 'viewFaculties' },
          { id: 'students', labelKey: 'journeyStepStudents', descriptionKey: 'journeyStepStudentsRoster', status: 'available', to: '/app/students', actionKey: 'manageStudents' },
          { id: 'courses', labelKey: 'courses', descriptionKey: 'coursesLiveHint', status: 'available', to: '/app/courses' },
          { id: 'finance', labelKey: 'finance', descriptionKey: 'financeLiveHint', status: 'available', to: '/app/finance' },
          { id: 'hr', labelKey: 'hr', descriptionKey: 'hrLiveHint', status: 'available', to: '/app/hr' },
          { id: 'quality', labelKey: 'journeyStepDataQuality', descriptionKey: 'journeyStepDataQualityDesc', status: 'available', to: '/app/data-quality', actionKey: 'openDataQuality' },
          { id: 'documents', labelKey: 'journeyStepDocuments', descriptionKey: 'journeyStepDocumentsDesc', status: 'available', to: '/app/documents', actionKey: 'openDocuments' },
          { id: 'activity', labelKey: 'activityFeed', descriptionKey: 'activityFeedHint', status: 'available', to: '/app/activity' },
        ],
      }
    default:
      return {
        roleKey: role,
        titleKey: 'journeyGenericTitle',
        goalKey: 'journeyGenericGoal',
        steps: [
          { id: 'workspace', labelKey: 'journeyStepWorkspace', descriptionKey: 'journeyStepWorkspaceDesc', status: 'available', to: '/app/workspace', actionKey: 'openWorkspace' },
          { id: 'faculties', labelKey: 'journeyStepFacultiesBrowse', descriptionKey: 'journeyStepFacultiesDesc', status: 'available', to: '/app/faculties', actionKey: 'viewFaculties' },
          { id: 'programs', labelKey: 'journeyStepPrograms', descriptionKey: 'journeyStepProgramsDesc', status: 'available', to: '/app/programs', actionKey: 'viewPrograms' },
        ],
      }
  }
}
