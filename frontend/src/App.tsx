import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from '@/auth/AuthContext'
import { AppShell } from '@/components/layout/AppShell'
import { ProtectedRoute } from '@/routes/ProtectedRoute'
import { PermissionRoute } from '@/routes/PermissionRoute'
import { HomeRedirect } from '@/routes/HomeRedirect'
import { LoginPage } from '@/pages/LoginPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { StudentsPage } from '@/pages/StudentsPage'
import { StudentDetailPage } from '@/pages/StudentDetailPage'
import { MyStudentProfilePage } from '@/pages/MyStudentProfilePage'
import { AccountSettingsPage } from '@/pages/AccountSettingsPage'
import { FacultiesPage, LecturersPage, ProgramsPage } from '@/pages/CatalogPages'
import { DataQualityPage } from '@/pages/DataQualityPage'
import { DocumentsPage } from '@/pages/DocumentsPage'
import { WorkspacePage } from '@/pages/WorkspacePage'
import { AccessDeniedPage } from '@/pages/AccessDeniedPage'
import { LecturerWorkspacePage } from '@/pages/LecturerWorkspacePage'
import { AdmissionsPage } from '@/pages/AdmissionsPage'
import { ActivityPage } from '@/pages/ActivityPage'
import {
  AttendancePage,
  CoursesPage,
  EnrollmentPage,
  FinancePage,
  GradesPage,
  HelpdeskPage,
  HrPage,
  LibraryPage,
  TimetablePage,
} from '@/pages/school/OpsPages'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/app" element={<AppShell />}>
                <Route index element={<HomeRedirect />} />
                <Route path="workspace" element={<WorkspacePage />} />
                <Route path="settings" element={<AccountSettingsPage />} />
                <Route path="access-denied" element={<AccessDeniedPage />} />
                <Route element={<PermissionRoute anyOf={['REPORT_EXECUTIVE', 'REPORT_ACADEMIC', 'REPORT_FINANCE']} />}>
                  <Route path="dashboard" element={<DashboardPage />} />
                </Route>
                <Route element={<PermissionRoute anyOf={['STUDENT_READ', 'STUDENT_WRITE']} />}>
                  <Route path="students" element={<StudentsPage />} />
                  <Route path="students/:id" element={<StudentDetailPage />} />
                </Route>
                <Route element={<PermissionRoute anyOf={['STUDENT_SELF']} />}>
                  <Route path="my-profile" element={<MyStudentProfilePage />} />
                </Route>
                <Route element={<PermissionRoute anyOf={['LECTURER_SELF', 'LECTURER_READ']} />}>
                  <Route path="lecturer-workspace" element={<LecturerWorkspacePage />} />
                </Route>
                <Route element={<PermissionRoute anyOf={['ADMISSION_READ', 'ADMISSION_WRITE']} />}>
                  <Route path="admissions" element={<AdmissionsPage />} />
                </Route>
                <Route element={<PermissionRoute anyOf={['STUDENT_READ', 'STUDENT_SELF', 'LECTURER_READ', 'LECTURER_SELF', 'REPORT_ACADEMIC', 'FACULTY_MANAGE', 'PROGRAM_MANAGE']} />}>
                  <Route path="faculties" element={<FacultiesPage />} />
                  <Route path="programs" element={<ProgramsPage />} />
                </Route>
                <Route element={<PermissionRoute anyOf={['LECTURER_READ', 'LECTURER_WRITE']} />}>
                  <Route path="lecturers" element={<LecturersPage />} />
                </Route>
                <Route element={<PermissionRoute anyOf={['COURSE_MANAGE', 'ENROLLMENT_MANAGE', 'REPORT_ACADEMIC', 'LECTURER_READ', 'STUDENT_READ', 'STUDENT_SELF', 'SYSTEM_CONFIG']} />}>
                  <Route path="courses" element={<CoursesPage />} />
                </Route>
                <Route element={<PermissionRoute anyOf={['ENROLLMENT_MANAGE', 'ENROLLMENT_SELF', 'STUDENT_READ', 'LECTURER_READ', 'REPORT_ACADEMIC', 'SYSTEM_CONFIG']} />}>
                  <Route path="enrollment" element={<EnrollmentPage />} />
                </Route>
                <Route element={<PermissionRoute anyOf={['COURSE_MANAGE', 'ENROLLMENT_MANAGE', 'ENROLLMENT_SELF', 'LECTURER_SELF', 'STUDENT_SELF', 'SYSTEM_CONFIG']} />}>
                  <Route path="timetable" element={<TimetablePage />} />
                </Route>
                <Route element={<PermissionRoute anyOf={['ATTENDANCE_MANAGE', 'ATTENDANCE_SELF', 'LECTURER_READ', 'LECTURER_SELF', 'REPORT_ACADEMIC', 'SYSTEM_CONFIG']} />}>
                  <Route path="attendance" element={<AttendancePage />} />
                </Route>
                <Route element={<PermissionRoute anyOf={['GRADE_SUBMIT', 'GRADE_APPROVE', 'GRADE_SELF', 'LECTURER_READ', 'LECTURER_SELF', 'REPORT_ACADEMIC', 'SYSTEM_CONFIG']} />}>
                  <Route path="grades" element={<GradesPage />} />
                </Route>
                <Route element={<PermissionRoute anyOf={['FINANCE_MANAGE', 'FINANCE_SELF', 'REPORT_FINANCE', 'SYSTEM_CONFIG']} />}>
                  <Route path="finance" element={<FinancePage />} />
                </Route>
                <Route element={<PermissionRoute anyOf={['LIBRARY_MANAGE', 'LIBRARY_SELF']} />}>
                  <Route path="library" element={<LibraryPage />} />
                </Route>
                <Route element={<PermissionRoute anyOf={['HELPDESK_MANAGE', 'HELPDESK_SELF', 'SYSTEM_CONFIG']} />}>
                  <Route path="helpdesk" element={<HelpdeskPage />} />
                </Route>
                <Route element={<PermissionRoute anyOf={['HR_MANAGE', 'SYSTEM_CONFIG', 'REPORT_EXECUTIVE']} />}>
                  <Route path="hr" element={<HrPage />} />
                </Route>
                <Route element={<PermissionRoute anyOf={['DOCUMENT_MANAGE', 'DOCUMENT_SELF', 'AUDIT_READ']} />}>
                  <Route path="documents" element={<DocumentsPage />} />
                </Route>
                <Route element={<PermissionRoute anyOf={['DATA_QUALITY_READ', 'DATA_QUALITY_MANAGE', 'AUDIT_READ']} />}>
                  <Route path="data-quality" element={<DataQualityPage />} />
                </Route>
                <Route element={<PermissionRoute anyOf={['AUDIT_READ', 'SYSTEM_CONFIG', 'REPORT_EXECUTIVE']} />}>
                  <Route path="activity" element={<ActivityPage />} />
                </Route>
              </Route>
            </Route>
            <Route path="/" element={<Navigate to="/app" replace />} />
            <Route path="*" element={<Navigate to="/app" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  )
}
