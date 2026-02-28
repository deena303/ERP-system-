import { useState, useEffect } from 'react'
import clsx from 'clsx'
import { useAuth } from '../../context/AuthContext'
import type { UserRole } from '../../types/database'
import toast from 'react-hot-toast'

interface NavItem {
  label: string
  icon: string
  sectionId: string
}

// ─── ROLE-SPECIFIC MENUS (per FRS v2.0) ──────────────────────────────────────

const STUDENT_MENU: NavItem[] = [
  { label: 'Dashboard', icon: 'fa-home', sectionId: 'dashboard' },
  { label: 'Attendance', icon: 'fa-user-check', sectionId: 'attendance' },
  { label: 'Timetable', icon: 'fa-calendar-alt', sectionId: 'timetable' },
  { label: 'Portion Completed', icon: 'fa-chart-pie', sectionId: 'portion' },
  { label: 'Internal Marks', icon: 'fa-pen-fancy', sectionId: 'internalMarks' },
  { label: 'Results', icon: 'fa-poll', sectionId: 'results' },
  { label: 'Fees', icon: 'fa-file-invoice-dollar', sectionId: 'fees' },
  { label: 'Single OD', icon: 'fa-file-signature', sectionId: 'singleOD' },
  { label: 'Notes', icon: 'fa-book', sectionId: 'notes' },
  { label: 'Notifications', icon: 'fa-bell', sectionId: 'notifications' },
]

const FACULTY_MENU: NavItem[] = [
  { label: 'Dashboard', icon: 'fa-tachometer-alt', sectionId: 'dashboard' },
  { label: 'Planning', icon: 'fa-project-diagram', sectionId: 'planning' },
  { label: 'Faculty HR', icon: 'fa-user-tie', sectionId: 'facultyHR' },
  { label: 'Attendance', icon: 'fa-user-check', sectionId: 'attendance' },
  { label: 'Internal Marks', icon: 'fa-pen-fancy', sectionId: 'internalMarks' },
  { label: 'Portion', icon: 'fa-book-open', sectionId: 'portion' },
  { label: 'Examination', icon: 'fa-graduation-cap', sectionId: 'examination' },
  { label: 'Student Info', icon: 'fa-address-book', sectionId: 'studentInfo' },
  { label: 'Upload Notes', icon: 'fa-file-upload', sectionId: 'uploadNotes' },
  { label: 'Announcements', icon: 'fa-bullhorn', sectionId: 'announcements' },
  { label: 'Reports', icon: 'fa-file-pdf', sectionId: 'reports' },
]

const HOD_MENU: NavItem[] = [
  { label: 'Dashboard', icon: 'fa-tachometer-alt', sectionId: 'dashboard' },
  { label: 'Timetable', icon: 'fa-calendar-alt', sectionId: 'timetable' },
  { label: 'Dept Details', icon: 'fa-building', sectionId: 'deptDetails' },
  { label: 'Examination', icon: 'fa-graduation-cap', sectionId: 'examination' },
  { label: 'Student Info', icon: 'fa-user-graduate', sectionId: 'studentInfo' },
  { label: 'Reports', icon: 'fa-chart-bar', sectionId: 'reports' },
  { label: 'Fees', icon: 'fa-file-invoice-dollar', sectionId: 'fees' },
  { label: 'Student Upload', icon: 'fa-upload', sectionId: 'studentUpload' },
  { label: 'OD Requests', icon: 'fa-file-alt', sectionId: 'odRequests' },
]

const VP_MENU: NavItem[] = [
  { label: 'Dashboard', icon: 'fa-tachometer-alt', sectionId: 'dashboard' },
  { label: 'OD Requests', icon: 'fa-file-signature', sectionId: 'odRequests' },
  { label: 'Announcements', icon: 'fa-bullhorn', sectionId: 'announcements' },
  { label: 'Faculty HR', icon: 'fa-user-tie', sectionId: 'facultyHR' },
  { label: 'Results', icon: 'fa-poll', sectionId: 'results' },
  { label: 'Student Info', icon: 'fa-users', sectionId: 'studentInfo' },
  { label: 'Analytics', icon: 'fa-chart-bar', sectionId: 'analytics' },
  { label: 'Fees', icon: 'fa-file-invoice-dollar', sectionId: 'fees' },
  { label: 'Reports', icon: 'fa-file-excel', sectionId: 'reports' },
]

const PRINCIPAL_MENU: NavItem[] = [
  { label: 'Dashboard', icon: 'fa-tachometer-alt', sectionId: 'dashboard' },
  { label: 'OD Requests', icon: 'fa-file-signature', sectionId: 'odRequests' },
  { label: 'Announcements', icon: 'fa-bullhorn', sectionId: 'announcements' },
  { label: 'Faculty HR', icon: 'fa-user-tie', sectionId: 'facultyHR' },
  { label: 'Results', icon: 'fa-poll', sectionId: 'results' },
  { label: 'Admissions', icon: 'fa-user-plus', sectionId: 'admissions' },
  { label: 'Student Info', icon: 'fa-users', sectionId: 'studentInfo' },
  { label: 'Analytics', icon: 'fa-chart-bar', sectionId: 'analytics' },
  { label: 'Fees', icon: 'fa-file-invoice-dollar', sectionId: 'fees' },
  { label: 'Reports', icon: 'fa-file-contract', sectionId: 'reports' },
]

const PARENT_MENU: NavItem[] = [
  { label: 'Dashboard', icon: 'fa-home', sectionId: 'dashboard' },
  { label: 'Attendance', icon: 'fa-user-check', sectionId: 'attendance' },
  { label: 'Internal Marks', icon: 'fa-pen-fancy', sectionId: 'internalMarks' },
  { label: 'Results', icon: 'fa-poll', sectionId: 'results' },
  { label: 'Concerns', icon: 'fa-comments', sectionId: 'concerns' },
]

const SUPER_ADMIN_MENU: NavItem[] = [
  { label: 'Dashboard', icon: 'fa-shield-alt', sectionId: 'dashboard' },
  { label: 'Manage Roles', icon: 'fa-user-cog', sectionId: 'manageRoles' },
  { label: 'Fee Management', icon: 'fa-file-invoice-dollar', sectionId: 'fees' },
  { label: 'Admissions', icon: 'fa-user-plus', sectionId: 'admissions' },
  { label: 'Academic Lifecycle', icon: 'fa-sync-alt', sectionId: 'academicLifecycle' },
  { label: 'Modify Attendance', icon: 'fa-edit', sectionId: 'modifyAttendance' },
  { label: 'Audit Logs', icon: 'fa-clipboard-list', sectionId: 'auditLogs' },
  { label: 'Analytics', icon: 'fa-chart-line', sectionId: 'analytics' },
  { label: 'System Settings', icon: 'fa-cogs', sectionId: 'systemSettings' },
  { label: 'Portal Access', icon: 'fa-key', sectionId: 'portalAccess' },
]

const ROLE_MENUS: Record<UserRole, NavItem[]> = {
  student: STUDENT_MENU,
  faculty: FACULTY_MENU,
  hod: HOD_MENU,
  'junior-admin': VP_MENU,
  'executive-admin': PRINCIPAL_MENU,
  'super-admin': SUPER_ADMIN_MENU,
  parent: PARENT_MENU,
}

const ROLE_LABELS: Record<UserRole, string> = {
  student: 'Student Portal',
  faculty: 'Faculty Portal',
  hod: 'HOD Portal',
  'junior-admin': 'Vice Principal',
  'executive-admin': 'Principal',
  'super-admin': 'Super Admin',
  parent: 'Parent Portal',
}

interface SidebarProps {
  activeSection: string
  onNavigate: (sectionId: string) => void
  activeMode?: 'native' | 'faculty'
  onModeChange?: (mode: 'native' | 'faculty') => void
}

export default function Sidebar({ activeSection, onNavigate, activeMode = 'native', onModeChange }: SidebarProps) {
  const { session, logout, impersonatingRole } = useAuth()
  const [collapsed, setCollapsed] = useState(false)
  const actualRole = session?.role ?? 'student'
  const role = impersonatingRole ?? actualRole

  const hasDualNavbar = ['hod', 'junior-admin', 'executive-admin'].includes(role)

  const menuItems = activeMode === 'faculty' ? FACULTY_MENU : (ROLE_MENUS[role] ?? STUDENT_MENU)

  const [hasStudents, setHasStudents] = useState(false)
  useEffect(() => {
    // Listen for custom event from StudentUploadSection
    const handleStudentsUploaded = () => setHasStudents(true)
    window.addEventListener('studentsUploaded', handleStudentsUploaded)
    return () => window.removeEventListener('studentsUploaded', handleStudentsUploaded)
  }, [])

  const handleLogout = async () => {
    if (!window.confirm('Logout from MSAJCE ERP?')) return
    await logout()
    toast.success('Logged out successfully')
  }

  return (
    <aside
      className={clsx(
        'flex flex-col bg-gradient-to-b from-[#0E5C43] to-[#0B4F3A] text-white h-screen sticky top-0 transition-all duration-300 z-50 flex-shrink-0',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Brand */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
        <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg">
          <span className="text-msajce-dark font-black text-sm">MS</span>
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <p className="font-black text-sm leading-tight text-white truncate">MSAJCE ERP</p>
            <p className="text-msajce-mint text-xs font-medium truncate">{ROLE_LABELS[role]}</p>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto text-white/40 hover:text-white transition-colors"
        >
          <i className={`fas ${collapsed ? 'fa-chevron-right' : 'fa-chevron-left'} text-xs`} />
        </button>
      </div>

      {/* Dual Navbar Switcher */}
      {hasDualNavbar && !collapsed && onModeChange && (
        <div className="px-3 py-4 bg-black/10 border-b border-white/5">
          <div className="flex bg-msajce-dark/50 p-1 rounded-lg">
            <button
              onClick={() => onModeChange('native')}
              className={clsx(
                'flex-1 py-1.5 text-[10px] font-bold rounded-md transition-all uppercase tracking-wider',
                activeMode === 'native' ? 'bg-msajce-primary text-white shadow-sm' : 'text-white/40 hover:text-white'
              )}
            >
              {role === 'hod' ? 'HOD' : role === 'junior-admin' ? 'VP' : 'Principal'}
            </button>
            <button
              onClick={() => onModeChange('faculty')}
              className={clsx(
                'flex-1 py-1.5 text-[10px] font-bold rounded-md transition-all uppercase tracking-wider',
                activeMode === 'faculty' ? 'bg-msajce-primary text-white shadow-sm' : 'text-white/40 hover:text-white'
              )}
            >
              Faculty
            </button>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 overflow-y-auto space-y-1">
        {menuItems.map((item) => {
          // Rule: Disable Attendance/Internal Marks in HOD Portal until students.length > 0
          const isRestrictedHODFeature = role === 'hod' && !hasStudents && ['attendance', 'internalMarks', 'examination'].includes(item.sectionId)

          return (
            <button
              key={item.sectionId}
              onClick={() => !isRestrictedHODFeature && onNavigate(item.sectionId)}
              title={collapsed ? item.label : undefined}
              className={clsx(
                'sidebar-link w-full text-left',
                activeSection === item.sectionId && 'active',
                isRestrictedHODFeature && 'opacity-50 cursor-not-allowed hover:bg-transparent hover:text-white/40'
              )}
            >
              <i className={`fas ${item.icon} text-base flex-shrink-0`} />
              {!collapsed && (
                <span className="flex-1 truncate flex items-center justify-between">
                  {item.label}
                  {isRestrictedHODFeature && <i className="fas fa-lock text-[10px] text-white/30 ml-2" title="Requires Student Upload"></i>}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* User + Logout */}
      <div className="border-t border-white/10 p-3 space-y-2">
        {!collapsed && (
          <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-white/5">
            <div className="w-8 h-8 bg-msajce-mint rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-msajce-dark text-xs font-bold">
                {session?.user.name?.[0]?.toUpperCase() ?? 'U'}
              </span>
            </div>
            <div className="overflow-hidden">
              <p className="text-white text-xs font-semibold truncate">{session?.user.name}</p>
              {session?.user.reg_no && (
                <p className="text-msajce-mint text-xs truncate">{session.user.reg_no}</p>
              )}
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-red-300 hover:bg-red-500/20 hover:text-red-200 transition-all text-sm font-medium"
          title={collapsed ? 'Logout' : undefined}
        >
          <i className="fas fa-power-off text-sm flex-shrink-0" />
          {!collapsed && 'Logout'}
        </button>
      </div>
    </aside>
  )
}
