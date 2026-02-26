import { useState } from 'react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { mockDb } from '../data/mockData'
import { useAuth } from '../context/AuthContext'
import type { TimetablePeriod } from '../types/database'
import ODManagementList from '../components/admin/ODManagementList'
import FacultyPage from './FacultyPage'
import StudentProfileView from '../components/shared/StudentProfileView'

// ── Dashboard ────────────────────────────────────────────────────────────────
function HODDashboard({ onNavigate }: { onNavigate: (s: string) => void }) {
  const { session } = useAuth()
  const stats = mockDb.attendance.getDeptStats().find(s => s.dept === session?.user?.department) || mockDb.attendance.getDeptStats()[0]

  return (
    <div>
      <div className="page-header">
        <h1>Department Overview</h1>
        <p>Head of Department Portal | {session?.user?.department}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Timetable Mgmt', icon: 'fa-calendar-alt', section: 'timetable', color: 'bg-msajce-mint/30 text-msajce-dark' },
          { label: 'Dept Details', icon: 'fa-building', section: 'deptDetails', color: 'bg-blue-50 text-blue-800' },
          { label: 'Student Info', icon: 'fa-user-graduate', section: 'studentInfo', color: 'bg-amber-50 text-amber-800' },
          { label: 'Reports', icon: 'fa-chart-bar', section: 'reports', color: 'bg-purple-50 text-purple-800' },
        ].map(a => (
          <button
            key={a.section}
            onClick={() => onNavigate(a.section)}
            className={`erp-card p-4 text-center cursor-pointer border-none ${a.color} transition-colors hover:opacity-80`}
          >
            <i className={`fas ${a.icon} text-2xl mb-2 block`} />
            <span className="text-sm font-semibold">{a.label}</span>
          </button>
        ))}
      </div>

      <div className="section-card">
        <div className="section-card-header">
          <h3>Department Health ({stats.dept})</h3>
        </div>
        <div className="section-card-body">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="text-center p-6 border border-slate-100 rounded-2xl bg-slate-50">
              <p className="text-4xl font-black text-slate-800">{stats.students}</p>
              <p className="text-sm text-slate-500 mt-2 font-semibold">Total Students</p>
            </div>
            <div className="text-center p-6 border border-slate-100 rounded-2xl bg-msajce-mint/10">
              <p className="text-4xl font-black text-msajce-dark">{stats.avgAttendance}%</p>
              <p className="text-sm text-msajce-dark mt-2 font-semibold">Average Attendance</p>
            </div>
            <div className="text-center p-6 border border-slate-100 rounded-2xl bg-blue-50">
              <p className="text-4xl font-black text-blue-700">{stats.performance}%</p>
              <p className="text-sm text-blue-700 mt-2 font-semibold">Academic Performance</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Timetable Management ─────────────────────────────────────────────────────
function HODTimetable() {
  const { session } = useAuth()
  const dept = session?.user?.department ?? 'Computer Science'
  const [year, setYear] = useState(3)
  const [day, setDay] = useState('Monday')

  const subjects = mockDb.subjects.getByDept(dept)
  const faculty = mockDb.users.getFaculty().filter(f => f.department === dept)
  const timetable = mockDb.timetable.getByDay(dept, year, day, 'A')

  const [periods, setPeriods] = useState<TimetablePeriod[]>(
    timetable?.periods || Array(7).fill(null).map((_, i) => ({ hour: i + 1, subject_code: '', subject_name: 'Free Period', faculty_id: '', faculty_name: '' }))
  )

  const handleSubjectChange = (hour: number, subId: string) => {
    const sub = subjects.find(s => s.id === subId)
    setPeriods(prev => prev.map(p => p.hour === hour ? {
      ...p,
      subject_code: sub?.code || '',
      subject_name: sub?.name || 'Free Period'
    } : p))
  }

  const handleFacultyChange = (hour: number, facId: string) => {
    const fac = faculty.find(f => f.id === facId)
    setPeriods(prev => prev.map(p => p.hour === hour ? {
      ...p,
      faculty_id: fac?.id || '',
      faculty_name: fac?.name || ''
    } : p))
  }

  const handleSave = () => {
    const userId = session?.user?.id ?? 'h-1'

    if (timetable) {
      mockDb.timetable.update(timetable.id, periods, userId)
    }

    // ── Auto Notifications ──
    // Notify Faculty
    mockDb.notifications.add({
      id: `n-tt-fac-${Date.now()}`,
      title: 'Timetable Updated',
      message: `The timetable has been updated for ${dept} Year ${year} Section A. Please check your assigned periods.`,
      target_roles: ['faculty'],
      target_departments: [dept],
      sent_by: userId,
      created_at: new Date().toISOString()
    })

    // Notify Students
    mockDb.notifications.add({
      id: `n-tt-stu-${Date.now() + 1}`,
      title: 'Updated Class Timetable',
      message: `Your class timetable has been updated by HOD. Please review the updated schedule for ${day}.`,
      target_roles: ['student'],
      target_departments: [dept],
      sent_by: userId,
      created_at: new Date().toISOString()
    })

    mockDb.audit.log('timetable_updated', userId, `Saved timetable for ${dept} Year ${year} ${day} with notifications`)

    alert('Timetable synced successfully! Notifications sent to Faculty and Students.')
  }

  return (
    <div>
      <div className="page-header">
        <h1>Timetable Management</h1>
        <p>Real-time sync scheduling system</p>
      </div>

      <div className="erp-card p-6 mb-6">
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="erp-label">Year of Study</label>
            <select className="erp-input w-full" value={year} onChange={e => setYear(Number(e.target.value))}>
              {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
            </select>
          </div>
          <div className="flex-1">
            <label className="erp-label">Day of Week</label>
            <select className="erp-input w-full" value={day} onChange={e => setDay(e.target.value)}>
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="section-card">
        <div className="section-card-header bg-msajce-mint/20 border-b border-msajce-mint/30">
          <h3><i className="fas fa-clock mr-2 text-msajce-dark"></i>Schedule Configuration</h3>
        </div>
        <div className="section-card-body p-0">
          <table className="erp-table m-0">
            <thead>
              <tr>
                <th className="w-20 text-center">Hour</th>
                <th>Subject Mapping</th>
                <th>Faculty Assignment</th>
              </tr>
            </thead>
            <tbody>
              {periods.map(p => (
                <tr key={p.hour} className="hover:bg-slate-50 transition-colors">
                  <td className="text-center font-black text-msajce-dark bg-slate-50 border-r border-slate-100">{p.hour}</td>
                  <td className="p-3">
                    <select
                      className="erp-input w-full text-sm font-semibold"
                      value={subjects.find(s => s.code === p.subject_code)?.id || ''}
                      onChange={e => handleSubjectChange(p.hour, e.target.value)}
                    >
                      <option value="">-- Free Period --</option>
                      {subjects.map(s => <option key={s.id} value={s.id}>{s.code} - {s.name}</option>)}
                    </select>
                  </td>
                  <td className="p-3">
                    <select
                      className="erp-input w-full text-sm font-semibold"
                      value={p.faculty_id || ''}
                      onChange={e => handleFacultyChange(p.hour, e.target.value)}
                      disabled={!p.subject_code}
                    >
                      <option value="">-- Unassigned --</option>
                      {faculty.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
            <button className="erp-btn-ghost">Reset Changes</button>
            <button className="erp-btn-primary" onClick={handleSave}>
              <i className="fas fa-sync-alt mr-2"></i> Sync Timetable
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Department Details (Dashboard View) ───────────────────────────────────────
function HODDeptDetails({ onSelectStudent }: { onSelectStudent: (s: any) => void }) {
  const { session } = useAuth()
  const [yearFilter, setYearFilter] = useState('all')

  const students = mockDb.users.getStudents().filter(s =>
    s.department === session?.user?.department && (yearFilter === 'all' || s.year?.toString() === yearFilter)
  )

  const shortageStudents = students.filter(s => {
    const pct = parseFloat(mockDb.attendance.getStudentPercentage(s.id))
    return pct < 75 && pct > 0
  })

  // Summary Metrics
  const avgAttendance = students.length > 0
    ? (students.reduce((acc, s) => acc + parseFloat(mockDb.attendance.getStudentPercentage(s.id)), 0) / students.length).toFixed(1)
    : '0.0'

  const topStudent = students.reduce((top, s) => {
    const pct = parseFloat(mockDb.attendance.getStudentPercentage(s.id))
    const topPct = parseFloat(mockDb.attendance.getStudentPercentage(top?.id || ''))
    return pct > topPct ? s : top
  }, students[0])

  return (
    <div>
      <div className="page-header flex justify-between items-end">
        <div>
          <h1>Department Health</h1>
          <p>Performance & Attendance Monitoring</p>
        </div>
        <div className="w-48">
          <label className="erp-label !text-[10px]">Filter by Year</label>
          <select className="erp-input w-full" value={yearFilter} onChange={e => setYearFilter(e.target.value)}>
            <option value="all">All Years</option>
            {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Students', value: students.length, icon: 'fa-users', color: 'bg-blue-50 text-blue-700' },
          { label: 'Avg Attendance', value: `${avgAttendance}%`, icon: 'fa-chart-line', color: 'bg-msajce-mint/20 text-msajce-dark' },
          { label: 'Below 75%', value: shortageStudents.length, icon: 'fa-exclamation-triangle', color: 'bg-red-50 text-red-700' },
          { label: 'Top Performer', value: topStudent?.name || 'N/A', icon: 'fa-award', color: 'bg-amber-50 text-amber-700' },
        ].map((c, i) => (
          <div key={i} className={`erp-card p-6 border-none ${c.color} flex items-center gap-4`}>
            <div className="w-12 h-12 rounded-2xl bg-white/50 flex items-center justify-center text-xl">
              <i className={`fas ${c.icon}`}></i>
            </div>
            <div>
              <p className="text-[10px] font-black uppercase opacity-60 tracking-widest">{c.label}</p>
              <p className="text-xl font-black truncate max-w-[140px]">{c.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="section-card border-red-200">
        <div className="section-card-header bg-red-50 border-b border-red-100 flex justify-between items-center">
          <h3 className="text-red-700"><i className="fas fa-exclamation-triangle mr-2"></i>Critical Attendance Shortage (&lt;75%)</h3>
          <span className="badge-danger">{shortageStudents.length} Students</span>
        </div>
        <div className="section-card-body p-0">
          {shortageStudents.length === 0 ? (
            <div className="p-12 text-center text-slate-500 font-semibold italic">
              <i className="fas fa-check-circle text-4xl text-msajce-mint block mb-3 opacity-30"></i>
              No students are currently in critical shortage for this year.
            </div>
          ) : (
            <table className="erp-table m-0">
              <thead><tr><th>Reg No</th><th>Student Name</th><th>Year</th><th className="text-right">Attendance</th></tr></thead>
              <tbody>
                {shortageStudents.map(s => {
                  const pct = mockDb.attendance.getStudentPercentage(s.id)
                  const isSevere = parseFloat(pct) < 65
                  return (
                    <tr key={s.id} onClick={() => onSelectStudent(s)} className="hover:bg-red-50/50 cursor-pointer transition-colors group">
                      <td className="font-mono text-sm text-slate-500">{s.reg_no}</td>
                      <td className="font-bold text-slate-800 group-hover:text-red-700">{s.name}</td>
                      <td>Year {s.year}</td>
                      <td className="text-right">
                        <span className={`px-4 py-1.5 rounded-full text-xs font-black ${isSevere ? 'bg-red-600 text-white' : 'bg-red-100 text-red-700'}`}>
                          {pct}%
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Student Info (Directory View) ─────────────────────────────────────────────
function HODStudentInfo({ onSelectStudent }: { onSelectStudent: (s: any) => void }) {
  const { session } = useAuth()
  const [filter, setFilter] = useState({ year: '', section: '', search: '' })

  const students = mockDb.users.getStudents().filter(s =>
    s.department === session?.user?.department &&
    (!filter.year || String(s.year) === filter.year) &&
    (!filter.section || s.section === filter.section) &&
    (!filter.search ||
      s.name.toLowerCase().includes(filter.search.toLowerCase()) ||
      s.reg_no?.toLowerCase().includes(filter.search.toLowerCase())
    )
  )

  return (
    <div>
      <div className="page-header">
        <h1>Student Directory</h1>
        <p>Comprehensive student tracking system</p>
      </div>

      <div className="erp-card p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1">
            <label className="erp-label !text-[10px]">Quick Search</label>
            <div className="relative">
              <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></i>
              <input
                type="text"
                className="erp-input w-full pl-10"
                placeholder="Name or Register No..."
                value={filter.search}
                onChange={e => setFilter(prev => ({ ...prev, search: e.target.value }))}
              />
            </div>
          </div>
          <div>
            <label className="erp-label !text-[10px]">Year</label>
            <select className="erp-input w-full" value={filter.year} onChange={e => setFilter(prev => ({ ...prev, year: e.target.value }))}>
              <option value="">All Years</option>
              {['1', '2', '3', '4'].map(y => <option key={y} value={y}>Year {y}</option>)}
            </select>
          </div>
          <div>
            <label className="erp-label !text-[10px]">Section</label>
            <select className="erp-input w-full" value={filter.section} onChange={e => setFilter(prev => ({ ...prev, section: e.target.value }))}>
              <option value="">All Sections</option>
              {['A', 'B', 'C'].map(s => <option key={s} value={s}>Section {s}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="section-card">
        <div className="section-card-header">
          <h3>Department Students ({students.length})</h3>
        </div>
        <div className="section-card-body p-0 overflow-x-auto">
          <table className="erp-table m-0" style={{ tableLayout: 'fixed', width: '100%' }}>
            <thead>
              <tr>
                <th style={{ width: '18%' }}>Reg No</th>
                <th style={{ width: '25%' }}>Name</th>
                <th style={{ width: '25%' }}>Department</th>
                <th style={{ width: '12%' }}>Year</th>
                <th style={{ width: '20%' }} className="text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {students.map(s => (
                <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                  <td className="font-mono text-sm text-slate-500">{s.reg_no || 'N/A'}</td>
                  <td className="font-bold text-slate-800">{s.name}</td>
                  <td className="text-sm font-semibold text-slate-600">{s.department}</td>
                  <td className="text-sm font-semibold text-slate-600">Year {s.year}</td>
                  <td className="text-center">
                    <button
                      onClick={() => onSelectStudent(s)}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold bg-msajce-mint/25 text-msajce-dark hover:bg-msajce-mint/50 transition-colors cursor-pointer"
                    >
                      <i className="fas fa-eye text-[10px]"></i> View Profile
                    </button>
                  </td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-slate-400 font-bold italic">No students matching your search filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ── HODPage (Main) ───────────────────────────────────────────────────────────
export default function HODPage() {
  const [activeSection, setActiveSection] = useState('dashboard')
  const [activeMode, setActiveMode] = useState<'native' | 'faculty'>('native')
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null)

  const handleSelectStudent = (s: any) => {
    setSelectedStudent(s)
    setActiveSection('profileView')
  }

  const renderSection = () => {
    if (selectedStudent && activeSection === 'profileView') {
      return <StudentProfileView student={selectedStudent} onBack={() => { setSelectedStudent(null); setActiveSection('studentInfo'); }} />
    }

    switch (activeSection) {
      case 'dashboard': return <HODDashboard onNavigate={setActiveSection} />
      case 'timetable': return <HODTimetable />
      case 'deptDetails': return <HODDeptDetails onSelectStudent={handleSelectStudent} />
      case 'studentInfo': return <HODStudentInfo onSelectStudent={handleSelectStudent} />
      case 'odRequests': return <ODManagementList stage="hod" title="HOD Level OD Approvals" />
      case 'reports': return <div className="p-8 text-center text-slate-500"><i className="fas fa-tools text-4xl mb-4 text-slate-300 block"></i>Reports Engine coming soon. Refer to Faculty portal for PDF generation.</div>
      default: return <HODDashboard onNavigate={setActiveSection} />
    }
  }

  if (activeMode === 'faculty') {
    return (
      <DashboardLayout
        activeSection={activeSection}
        onNavigate={setActiveSection}
        activeMode="faculty"
        onModeChange={setActiveMode}
      >
        <FacultyPage isShared contentOnly activeSection={activeSection} onNavigate={setActiveSection} />
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout
      activeSection={activeSection}
      onNavigate={setActiveSection}
      activeMode="native"
      onModeChange={setActiveMode}
    >
      {renderSection()}
    </DashboardLayout>
  )
}
