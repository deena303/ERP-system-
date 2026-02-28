import { useState } from 'react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { mockDb } from '../data/mockData'
import { useAuth } from '../context/AuthContext'
import ODManagementList from '../components/admin/ODManagementList'
import AnnouncementSection from '../components/admin/AnnouncementSection'
import FacultyPage from './FacultyPage'
import ReportsSection from '../components/faculty/ReportsSection'
import StudentProfileView from '../components/shared/StudentProfileView'
import ExaminationSection from '../components/shared/ExaminationSection'
import FeeManagementSection from '../components/shared/FeeManagementSection'
import StudentInfoSection from '../components/shared/StudentInfoSection'

// ── Dashboard ────────────────────────────────────────────────────────────────
function JuniorAdminDashboard({ onNavigate }: { onNavigate: (s: string) => void }) {
    const { session } = useAuth()
    const stats = mockDb.attendance.getDeptStats()

    const totalStudents = stats.reduce((sum, s) => sum + s.students, 0)
    const avgAttendance = (stats.reduce((sum, s) => sum + s.avgAttendance, 0) / stats.length).toFixed(1)

    return (
        <div>
            <div className="page-header">
                <h1>Welcome, <span className="text-amber-600">{session?.user?.name}</span></h1>
                <p>Junior Admin Portal | Overseeing Academic Operations</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                {[
                    { label: 'Overall Attendance', icon: 'fa-user-check', section: 'attendance', color: 'bg-msajce-mint/30 text-msajce-dark' },
                    { label: 'Portion Completion', icon: 'fa-book-open', section: 'portion', color: 'bg-blue-50 text-blue-800' },
                    { label: 'Student Directory', icon: 'fa-users', section: 'studentInfo', color: 'bg-amber-50 text-amber-800' },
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
                    <h3>Institution Health</h3>
                </div>
                <div className="section-card-body">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="text-center p-6 border border-slate-100 rounded-2xl bg-slate-50">
                            <p className="text-4xl font-black text-slate-800">{totalStudents}</p>
                            <p className="text-sm text-slate-500 mt-2 font-semibold">Total Students</p>
                        </div>
                        <div className="text-center p-6 border border-slate-100 rounded-2xl bg-msajce-mint/10">
                            <p className="text-4xl font-black text-msajce-dark">{avgAttendance}%</p>
                            <p className="text-sm text-msajce-dark mt-2 font-semibold">Average Attendance</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

// ── Overall Attendance ───────────────────────────────────────────────────────
function JuniorAdminAttendance() {
    const stats = mockDb.attendance.getDeptStats()
    return (
        <div>
            <div className="page-header"><h1>Overall Attendance Tracking</h1><p>Monitor attendance metrics across all departments</p></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {stats.map(d => (
                    <div key={d.dept} className="erp-card p-6">
                        <h3 className="font-bold text-msajce-dark text-lg mb-4 border-b border-slate-100 pb-2">{d.dept}</h3>
                        <div className="flex justify-between items-center mb-2">
                            <p className="text-sm text-slate-500 font-semibold">Average Attendance</p>
                            <p className="text-xl font-black text-msajce-dark">{d.avgAttendance}%</p>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2 mb-4">
                            <div className="bg-msajce-dark h-2 rounded-full" style={{ width: `${d.avgAttendance}%` }} />
                        </div>
                        <p className="text-xs text-slate-500 text-right">{d.students} Students Enrolled</p>
                    </div>
                ))}
            </div>
        </div>
    )
}

// ── Portion Completion ───────────────────────────────────────────────────────
function JuniorAdminPortion() {
    const portions = mockDb.portion.getAll()
    const subjects = mockDb.subjects.getAll()

    return (
        <div>
            <div className="page-header"><h1>Portion Completion Status</h1><p>Institution-wide syllabus tracking</p></div>
            <div className="section-card">
                <div className="section-card-header"><h3>Syllabus Status by Subject</h3></div>
                <div className="section-card-body overflow-x-auto">
                    <table className="erp-table">
                        <thead><tr><th>Code</th><th>Subject Name</th><th>Department</th><th>Completion</th><th>Remaining Topics</th></tr></thead>
                        <tbody>
                            {portions.map(p => {
                                const subj = subjects.find(s => s.id === p.subject_id)
                                return (
                                    <tr key={p.id}>
                                        <td className="font-mono text-sm">{subj?.code}</td>
                                        <td className="font-bold text-slate-800">{subj?.name}</td>
                                        <td className="text-sm">{subj?.department}</td>
                                        <td>
                                            <div className="flex items-center gap-3">
                                                <div className="w-24 bg-slate-100 rounded-full h-2">
                                                    <div className={`h-2 rounded-full ${p.percentage >= 80 ? 'bg-msajce-mint' : p.percentage >= 50 ? 'bg-blue-400' : 'bg-amber-400'}`} style={{ width: `${p.percentage}%` }} />
                                                </div>
                                                <span className="font-bold text-xs">{p.percentage}%</span>
                                            </div>
                                        </td>
                                        <td className="text-xs text-slate-500 font-medium">{p.topics_remaining || 'None'}</td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}



// ── JuniorAdminPage (Main) ───────────────────────────────────────────────────
export default function JuniorAdminPage() {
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
            case 'dashboard': return <JuniorAdminDashboard onNavigate={setActiveSection} />
            case 'attendance': return <JuniorAdminAttendance />
            case 'results': return <ExaminationSection userRole="junior-admin" />
            case 'portion': return <JuniorAdminPortion />
            case 'odRequests': return <ODManagementList stage="vp" title="Vice Principal OD Approvals" />
            case 'announcements': return <AnnouncementSection />
            case 'studentInfo': return <StudentInfoSection onSelectStudent={handleSelectStudent} />
            case 'fees': return <FeeManagementSection userRole="junior-admin" />
            case 'reports': return <ReportsSection />
            default: return <JuniorAdminDashboard onNavigate={setActiveSection} />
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
                <FacultyPage contentOnly activeSection={activeSection} onNavigate={setActiveSection} />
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
