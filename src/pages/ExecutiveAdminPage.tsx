import { useState } from 'react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { mockDb } from '../data/mockData'
import { useAuth } from '../context/AuthContext'
import type { AttendanceRecord } from '../types/database'
import ODManagementList from '../components/admin/ODManagementList'
import AnnouncementSection from '../components/admin/AnnouncementSection'
import FacultyPage from './FacultyPage'
import ReportsSection from '../components/faculty/ReportsSection'
import StudentProfileView from '../components/shared/StudentProfileView'
import ExaminationSection from '../components/shared/ExaminationSection'
import AdmissionSection from '../components/shared/AdmissionSection'
import AnalyticsDashboard from '../components/shared/AnalyticsDashboard'
import FeeManagementSection from '../components/shared/FeeManagementSection'
import StudentInfoSection from '../components/shared/StudentInfoSection'
import ReportsEngine from '../components/shared/ReportsEngine'

// ── Dashboard ────────────────────────────────────────────────────────────────
function ExecutiveAdminDashboard({ onNavigate }: { onNavigate: (s: string) => void }) {
    const { session } = useAuth()
    const stats = mockDb.attendance.getDeptStats()

    const totalStudents = stats.reduce((sum, s) => sum + s.students, 0)
    const avgAttendance = (stats.reduce((sum, s) => sum + s.avgAttendance, 0) / stats.length).toFixed(1)

    return (
        <div>
            <div className="page-header flex justify-between items-center">
                <div>
                    <h1>Welcome, <span className="text-amber-600">{session?.user?.name}</span></h1>
                    <p>Executive Admin Portal | Institutional Governance</p>
                </div>
                <div className="bg-msajce-mint/20 text-msajce-dark px-4 py-2 rounded-xl text-sm font-bold border border-msajce-mint">
                    <i className="fas fa-shield-alt mr-2"></i>Executive Privileges Active
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {[
                    { label: 'Modify Attendance', icon: 'fa-user-edit', section: 'modifyAttendance', color: 'bg-red-50 text-red-700 border border-red-100 shadow-sm shadow-red-100' },
                    { label: 'Overall Attendance', icon: 'fa-chart-pie', section: 'attendance', color: 'bg-msajce-mint/30 text-msajce-dark' },
                    { label: 'Examination', icon: 'fa-graduation-cap', section: 'results', color: 'bg-indigo-50 text-indigo-800' },
                    { label: 'Student Directory', icon: 'fa-users', section: 'studentInfo', color: 'bg-amber-50 text-amber-800' },
                ].map(a => (
                    <button
                        key={a.section}
                        onClick={() => onNavigate(a.section)}
                        className={`erp-card p-4 text-center cursor-pointer border-none ${a.color} transition-all hover:-translate-y-1 hover:shadow-md`}
                    >
                        <i className={`fas ${a.icon} text-2xl mb-2 block`} />
                        <span className="text-sm font-semibold">{a.label}</span>
                    </button>
                ))}
            </div>

            <div className="section-card">
                <div className="section-card-header">
                    <h3>Institution Metrics</h3>
                </div>
                <div className="section-card-body">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
function ExecutiveAdminAttendance() {
    const stats = mockDb.attendance.getDeptStats()
    return (
        <div>
            <div className="page-header"><h1>Overall Attendance Tracking</h1></div>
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

// ── Modify Frozen Attendance ─────────────────────────────────────────────────
function ExecutiveAdminModifyAttendance() {
    const { session } = useAuth()
    const [regNo, setRegNo] = useState('')
    const [date, setDate] = useState(new Date().toISOString().split('T')[0])
    const [record, setRecord] = useState<AttendanceRecord | null>(null)
    const [reason, setReason] = useState('')
    const [searched, setSearched] = useState(false)

    const handleSearch = () => {
        setSearched(true)
        if (!regNo.trim()) return

        const studentObj = mockDb.users.getStudents().find(s => s.reg_no === regNo)

        if (!studentObj) {
            setRecord(null)
            return
        }

        const dummyRecord: AttendanceRecord = {
            id: `att-${Date.now()}`,
            student_id: studentObj.id,
            subject_id: 's-1',
            date: date,
            status: 'absent',
            marked_by: 'faculty',
            frozen: mockDb.attendance.isFrozen(date),
            created_at: date,
            modified_at: null,
            modified_by: null,
            modification_reason: null
        }

        setRecord(dummyRecord)
    }

    const handleOverride = (newStatus: 'present' | 'absent' | 'od') => {
        if (!reason.trim()) {
            alert('A mandatory reason is required for overriding attendance.')
            return
        }

        mockDb.audit.log(
            'attendance_modified',
            session?.user?.id ?? 'ea-1',
            `EXECUTIVE OVERRIDE: Changed attendance for ${regNo} on ${date} from ${record?.status} to ${newStatus}. Reason: ${reason}`
        )

        alert(`Attendance overridden to ${newStatus.toUpperCase()} successfully. Action logged.`)
        setRecord(null)
        setSearched(false)
        setRegNo('')
        setReason('')
    }

    return (
        <div>
            <div className="page-header">
                <h1>Modify Frozen Attendance</h1>
                <p className="text-msajce-red font-semibold"><i className="fas fa-exclamation-triangle mr-2"></i>Executive Override Panel</p>
            </div>

            <div className="erp-card p-6 mb-6 border-t-4 border-red-500">
                <p className="text-sm text-slate-600 mb-4 bg-red-50 p-3 rounded-lg border border-red-100">
                    <strong>Warning:</strong> You are accessing the global attendance modification system. All overrides are permanently recorded in the immutable audit log under your ID.
                </p>
                <div className="flex gap-4 items-end">
                    <div className="flex-1">
                        <label className="erp-label">Student Register Number</label>
                        <input
                            type="text"
                            className="erp-input w-full font-mono"
                            placeholder="e.g. 311820104001"
                            value={regNo}
                            onChange={e => setRegNo(e.target.value)}
                        />
                    </div>
                    <div className="flex-1">
                        <label className="erp-label">Date</label>
                        <input
                            type="date"
                            className="erp-input w-full"
                            value={date}
                            onChange={e => setDate(e.target.value)}
                        />
                    </div>
                    <button onClick={handleSearch} className="erp-btn-primary px-8">
                        <i className="fas fa-search mr-2"></i> Find
                    </button>
                </div>
            </div>

            {searched && !record && regNo && (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-100 text-slate-500">
                    <i className="fas fa-user-slash text-4xl mb-3 block text-slate-300"></i>
                    No attendance record found for Register No {regNo} on this date.
                </div>
            )}

            {record && (
                <div className="section-card border-msajce-dark shadow-lg">
                    <div className="section-card-header bg-msajce-dark text-white">
                        <h3 className="text-white">Record Details</h3>
                    </div>
                    <div className="section-card-body space-y-6 bg-[#F4F6F8]">
                        <div className="grid grid-cols-3 gap-4 bg-white p-4 rounded-xl border border-slate-100">
                            <div><p className="text-xs text-slate-500 font-bold uppercase">Status</p><p className={`font-black text-xl ${record.status === 'absent' ? 'text-msajce-red' : 'text-msajce-dark'}`}>{record.status.toUpperCase()}</p></div>
                            <div><p className="text-xs text-slate-500 font-bold uppercase">Lock State</p><p className="font-bold text-slate-800">{record.frozen ? '🔒 Frozen (>24h)' : '🔓 Open'}</p></div>
                            <div><p className="text-xs text-slate-500 font-bold uppercase">Subject</p><p className="font-bold text-slate-800 font-mono">CS8591</p></div>
                        </div>

                        <div className="bg-white p-5 rounded-xl border border-red-200">
                            <label className="erp-label text-red-700">Modification Reason (Required for Audit)</label>
                            <input
                                type="text"
                                className="erp-input w-full border-red-200 focus:border-red-500 focus:ring-red-200"
                                placeholder="Enter specific reason for this override..."
                                value={reason}
                                onChange={e => setReason(e.target.value)}
                            />

                            <div className="mt-6 flex flex-wrap gap-3">
                                {record.status !== 'present' && (
                                    <button onClick={() => handleOverride('present')} className="px-6 py-2.5 bg-msajce-dark text-white font-bold rounded-xl shadow-md hover:bg-[#0b4030] transition-colors">
                                        Override to P (Present)
                                    </button>
                                )}
                                {record.status !== 'absent' && (
                                    <button onClick={() => handleOverride('absent')} className="px-6 py-2.5 bg-msajce-red text-white font-bold rounded-xl shadow-md hover:bg-red-700 transition-colors">
                                        Override to A (Absent)
                                    </button>
                                )}
                                {record.status !== 'od' && (
                                    <button onClick={() => handleOverride('od')} className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-xl shadow-md hover:bg-blue-700 transition-colors">
                                        Override to OD (On Duty)
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}


// ── ExecutiveAdminPage (Main) ────────────────────────────────────────────────
export default function ExecutiveAdminPage() {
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
            case 'dashboard': return <ExecutiveAdminDashboard onNavigate={setActiveSection} />
            case 'odRequests': return <ODManagementList stage="principal" title="Principal Final OD Approvals" />
            case 'announcements': return <AnnouncementSection />
            case 'attendance': return <ExecutiveAdminAttendance />
            case 'results': return <ExaminationSection userRole="executive-admin" />
            case 'admissions': return <AdmissionSection userRole="executive-admin" />
            case 'analytics': return <AnalyticsDashboard />
            case 'modifyAttendance': return <ExecutiveAdminModifyAttendance />
            case 'studentInfo': return <StudentInfoSection onSelectStudent={handleSelectStudent} />
            case 'fees': return <FeeManagementSection userRole="executive-admin" />
            case 'reports': return <ReportsEngine userRole="executive-admin" />
            default: return <ExecutiveAdminDashboard onNavigate={setActiveSection} />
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
