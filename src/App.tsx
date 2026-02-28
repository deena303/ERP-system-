import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import { PageLoader } from './components/ui/Loader'
import LoginPage from './components/auth/LoginPage'
import StudentPage from './pages/StudentPage'
import FacultyPage from './pages/FacultyPage'
import HODPage from './pages/HODPage'
import JuniorAdminPage from './pages/JuniorAdminPage'
import ExecutiveAdminPage from './pages/ExecutiveAdminPage'
import SuperAdminPage from './pages/SuperAdminPage'
import ParentPage from './pages/ParentPage'
import PublicEnquiry from './pages/PublicEnquiry'
import PublicStatusTracker from './pages/PublicStatusTracker'
import AdmissionApplication from './pages/AdmissionApplication'
import type { UserRole } from './types/database'

// ── Impersonation Banner ────────────────────────────────────────────────────
function ImpersonationBanner() {
  const { impersonatingRole, stopImpersonation } = useAuth()
  if (!impersonatingRole) return null

  const ROLE_DISPLAY: Record<UserRole, string> = {
    student: 'Student',
    faculty: 'Faculty',
    hod: 'HOD',
    'junior-admin': 'Vice Principal',
    'executive-admin': 'Principal',
    'super-admin': 'Super Admin',
    'parent': 'Parent',
  }

  return (
    <div className="sticky top-0 z-[100] bg-amber-400 border-b-2 border-amber-500 px-6 py-2.5 flex items-center justify-between shadow-md">
      <div className="flex items-center gap-3">
        <i className="fas fa-user-secret text-amber-800 text-lg"></i>
        <span className="font-bold text-amber-900 text-sm">
          You are viewing as: <span className="uppercase tracking-wider">{ROLE_DISPLAY[impersonatingRole]}</span>
          <span className="ml-2 text-amber-700 font-medium">(Impersonation Mode)</span>
        </span>
      </div>
      <button
        onClick={stopImpersonation}
        className="px-4 py-1.5 bg-amber-800 text-white text-xs font-bold rounded-lg hover:bg-amber-900 transition-colors shadow-sm flex items-center gap-2"
      >
        <i className="fas fa-sign-out-alt"></i> Exit Impersonation
      </button>
    </div>
  )
}

// ── Render portal by role ────────────────────────────────────────────────────
function PortalByRole({ role }: { role: UserRole }) {
  switch (role) {
    case 'student':
      return <StudentPage />
    case 'faculty':
      return <FacultyPage />
    case 'hod':
      return <HODPage />
    case 'junior-admin':
      return <JuniorAdminPage />
    case 'executive-admin':
      return <ExecutiveAdminPage />
    case 'super-admin':
      return <SuperAdminPage />
    case 'parent':
      return <ParentPage />
    default:
      return <Navigate to="/login" replace />
  }
}

// Role-based dashboard router
function DashboardRouter() {
  const { session, impersonatingRole } = useAuth()
  const actualRole: UserRole = session?.role ?? 'student'

  // If super-admin is impersonating, render that portal
  const activeRole = impersonatingRole ?? actualRole

  return (
    <>
      <ImpersonationBanner />
      <PortalByRole role={activeRole} />
    </>
  )
}

// Auth guard wrapper
function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth()
  if (loading) return <PageLoader />
  if (!session) return <Navigate to="/login" replace />
  return <>{children}</>
}

// Public route (redirect to dashboard if logged in)
function PublicRoute({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth()
  if (loading) return <PageLoader />
  if (session) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

function AppContent() {
  const { session } = useAuth()
  return (
    <NotificationProvider role={session?.role}>
      <Routes>
        <Route
          path="/login"
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          }
        />
        <Route path="/enquiry" element={<PublicEnquiry />} />
        <Route path="/application-status" element={<PublicStatusTracker />} />
        <Route path="/apply" element={<AdmissionApplication />} />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <DashboardRouter />
            </PrivateRoute>
          }
        />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </NotificationProvider>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
