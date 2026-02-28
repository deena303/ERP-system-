import { useState } from 'react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { mockDb } from '../data/mockData'
import { useAuth } from '../context/AuthContext'
import type { TimetablePeriod } from '../types/database'
import ODManagementList from '../components/admin/ODManagementList'
import FacultyPage from './FacultyPage'
import ExaminationSection from '../components/shared/ExaminationSection'
import FacultyHRSection from '../components/shared/FacultyHRSection'
import AnalyticsDashboard from '../components/shared/AnalyticsDashboard'
import ReportsEngine from '../components/shared/ReportsEngine'
import FeeManagementSection from '../components/shared/FeeManagementSection'
import StudentInfoSection from '../components/shared/StudentInfoSection'
import StudentProfileView from '../components/shared/StudentProfileView'
import StudentUploadSection from '../components/hod/StudentUploadSection'

// ── Dashboard ────────────────────────────────────────────────────────────────
function HODDashboard({ onNavigate, department }: { onNavigate: (s: string) => void, department: string }) {
  const { session } = useAuth()
  const stats = mockDb.attendance.getDeptStats().find(s => s.dept === department) || mockDb.attendance.getDeptStats()[0]

  return (
    <div>
      <div className="page-header">
        <h1>Department Overview</h1>
        <p>Head of Department Portal | {department}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Timetable Mgmt', icon: 'fa-calendar-alt', sectionId: 'timetable', color: 'bg-msajce-mint/30 text-msajce-dark' },
          { label: 'Dept Details', icon: 'fa-building', sectionId: 'deptDetails', color: 'bg-blue-50 text-blue-800' },
          { label: 'Student Upload', icon: 'fa-upload', sectionId: 'studentUpload', color: 'bg-green-50 text-green-800' },
          { label: 'Student Info', icon: 'fa-user-graduate', sectionId: 'studentInfo', color: 'bg-amber-50 text-amber-800' },
          { label: 'Announcements', icon: 'fa-bullhorn', sectionId: 'announcements', color: 'bg-purple-50 text-purple-800' },
        ].map(a => (
          <button
            key={a.sectionId}
            onClick={() => onNavigate(a.sectionId)}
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
  const [uploadMode, setUploadMode] = useState<'manual' | 'image'>('manual')
  const [timetableImage, setTimetableImage] = useState<File | null>(null)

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

  const convertTimetableImage = () => {
    if (!timetableImage) return
    alert('Processing image with OCR...')
    setTimeout(() => {
      alert('Timetable structure extracted from image!')
      setUploadMode('manual')
    }, 1500)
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

      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setUploadMode('manual')}
          className={`px-4 py-2 font-bold rounded-lg ${uploadMode === 'manual' ? 'bg-msajce-mint text-msajce-dark' : 'bg-slate-100 text-slate-500'}`}
        >
          Manual Form
        </button>
        <button
          onClick={() => setUploadMode('image')}
          className={`px-4 py-2 font-bold rounded-lg ${uploadMode === 'image' ? 'bg-msajce-mint text-msajce-dark' : 'bg-slate-100 text-slate-500'}`}
        >
          Image Upload (OCR)
        </button>
      </div>

      {uploadMode === 'image' ? (
        <div className="erp-card p-10 text-center border-dashed border-2">
          <i className="fas fa-image text-8xl text-slate-200 mb-6 block"></i>
          <h3 className="text-xl font-bold mb-2">Upload Timetable Image</h3>
          <p className="text-sm text-slate-500 mb-6">Take a photo of the printed timetable and upload it here.</p>
          <input type="file" accept="image/*" className="hidden" id="timetable-image-upload" onChange={e => setTimetableImage(e.target.files?.[0] || null)} />
          <div className="flex flex-col items-center gap-4">
            <label htmlFor="timetable-image-upload" className="erp-btn-ghost cursor-pointer">
              <i className="fas fa-upload mr-2"></i> Select Image
            </label>
            {timetableImage && (
              <div className="mt-4">
                <p className="text-sm font-semibold text-slate-700 mb-4">{timetableImage.name}</p>
                <button onClick={convertTimetableImage} className="erp-btn-primary bg-blue-600 hover:bg-blue-700">
                  <i className="fas fa-magic mr-2"></i> Extract Data
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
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
        </>
      )}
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

// ── HOD Announcements ─────────────────────────────────────────────────────────
function HODAnnouncements() {
  const [formData, setFormData] = useState({ message: '', target: 'Faculty' })
  const [messages, setMessages] = useState<any[]>([])

  const sendAnnouncement = (e: React.FormEvent) => {
    e.preventDefault()
    setMessages([{ id: Date.now(), ...formData, date: new Date().toISOString() }, ...messages])
    setFormData({ message: '', target: 'Faculty' })
    alert('Announcement broadcasted!')
  }

  return (
    <div>
      <div className="page-header">
        <h1>Announcements Broadcast</h1>
        <p>Send official departmental communications</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1">
          <div className="erp-card p-6">
            <h3 className="font-bold mb-4">New Announcement</h3>
            <form onSubmit={sendAnnouncement}>
              <div className="mb-4">
                <label className="erp-label">Target Audience</label>
                <select className="erp-input w-full" value={formData.target} onChange={e => setFormData({ ...formData, target: e.target.value })}>
                  <option>Faculty</option>
                  <option>Students</option>
                  <option>Both</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="erp-label">Message</label>
                <textarea required rows={4} className="erp-input w-full" value={formData.message} onChange={e => setFormData({ ...formData, message: e.target.value })} placeholder="Type your announcement here..."></textarea>
              </div>
              <button type="submit" className="erp-btn-primary w-full">
                <i className="fas fa-paper-plane mr-2"></i> Send Broadcast
              </button>
            </form>
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="section-card">
            <div className="section-card-header"><h3>Recent Broadcasts</h3></div>
            <div className="section-card-body">
              {messages.length === 0 ? (
                <p className="text-center py-10 text-slate-400 font-medium">No announcements sent yet.</p>
              ) : (
                <div className="space-y-4">
                  {messages.map(m => (
                    <div key={m.id} className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
                      <div className="flex justify-between items-start mb-2">
                        <span className="badge-blue"><i className="fas fa-users mr-1"></i> {m.target}</span>
                        <span className="text-xs text-slate-400 font-medium">Just now</span>
                      </div>
                      <p className="text-slate-800 text-sm">{m.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


// ── HODPage (Main) ───────────────────────────────────────────────────────────
export default function HODPage() {
  const { session } = useAuth()
  const [department, setDepartment] = useState(session?.user?.department || 'AIML')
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
      case 'dashboard': return <HODDashboard onNavigate={setActiveSection} department={department} />
      case 'timetable': return <HODTimetable />
      case 'examination': return <ExaminationSection userRole="hod" />
      case 'facultyHR': return <FacultyHRSection userRole="hod" />
      case 'analytics': return <AnalyticsDashboard />
      case 'deptDetails': return <HODDeptDetails onSelectStudent={handleSelectStudent} />
      case 'studentInfo': return <StudentInfoSection onSelectStudent={handleSelectStudent} />
      case 'studentUpload': return <StudentUploadSection />
      case 'fees': return <FeeManagementSection userRole="hod" />
      case 'odRequests': return <ODManagementList stage="hod" title="OD Approval (HOD)" />
      case 'announcements': return <HODAnnouncements />
      case 'reports': return <ReportsEngine userRole="hod" />
      default: return <HODDashboard onNavigate={setActiveSection} department={department} />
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
    <div className="flex flex-col h-full">
      <div className="bg-white border-b border-slate-200 px-8 pt-4 pb-0 flex gap-6 mt-1 flex-shrink-0">
        {['AIML', 'CSE', 'IT'].map(dept => (
          <button
            key={dept}
            onClick={() => setDepartment(dept)}
            className={`pb-3 px-2 font-bold text-sm tracking-wide transition-all ${department === dept ? 'border-b-[3px] border-msajce-mint text-msajce-dark' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <i className="fas fa-building mr-2 bg-slate-100 p-1.5 rounded text-xs"></i> {dept}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-auto">
        <DashboardLayout
          activeSection={activeSection}
          onNavigate={setActiveSection}
          activeMode="native"
          onModeChange={setActiveMode}
        >
          {renderSection()}
        </DashboardLayout>
      </div>
    </div>
  )
}
