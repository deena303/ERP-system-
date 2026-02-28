import { useState } from 'react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { mockDb } from '../data/mockData'
import PlanningSection from '../components/faculty/PlanningSection'
import ReportsSection from '../components/faculty/ReportsSection'
import InternalMarksSection from '../components/shared/InternalMarksSection'
import ExaminationSection from '../components/shared/ExaminationSection'
import FacultyHRSection from '../components/shared/FacultyHRSection'

import { useAuth } from '../context/AuthContext'

// ── Dashboard Overview ───────────────────────────────────────────────────────
function FacultyDashboard({ onNavigate }: { onNavigate: (s: string) => void }) {
    const { session } = useAuth()
    return (
        <div>
            <div className="page-header">
                <h1>Welcome, <span className="text-amber-600">{session?.user?.name}</span></h1>
                <p>Faculty Portal | MSAJCE ERP v3.0</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                {[
                    { label: 'Mark Attendance', icon: 'fa-user-check', section: 'attendance', color: 'bg-msajce-mint/30 text-msajce-dark' },
                    { label: 'Course Planning', icon: 'fa-project-diagram', section: 'planning', color: 'bg-blue-50 text-blue-800' },
                    { label: 'Internal Marks', icon: 'fa-pen-fancy', section: 'internalMarks', color: 'bg-emerald-50 text-emerald-800' },
                    { label: 'Examination', icon: 'fa-graduation-cap', section: 'examination', color: 'bg-indigo-50 text-indigo-800' },
                    { label: 'Update Portion', icon: 'fa-book-open', section: 'portion', color: 'bg-amber-50 text-amber-800' },
                    { label: 'Generate Reports', icon: 'fa-file-pdf', section: 'reports', color: 'bg-purple-50 text-purple-800' },
                ].map(a => (
                    <button
                        key={a.section}
                        onClick={() => onNavigate(a.section)}
                        className={`erp - card p - 4 text - center cursor - pointer border - none ${a.color} transition - colors hover: opacity - 80`}
                    >
                        <i className={`fas ${a.icon} text - 2xl mb - 2 block`} />
                        <span className="text-sm font-semibold">{a.label}</span>
                    </button>
                ))}
            </div>

            <div className="section-card">
                <div className="section-card-header">
                    <h3>Assigned Subjects</h3>
                </div>
                <div className="section-card-body">
                    <div className="space-y-3">
                        {mockDb.subjects.getAll().slice(0, 3).map(s => (
                            <div key={s.id} className="p-4 border border-slate-100 rounded-xl flex justify-between items-center bg-slate-50">
                                <div>
                                    <h4 className="font-bold text-msajce-dark">{s.code} - {s.name}</h4>
                                    <p className="text-xs text-slate-500 mt-1">{s.department} | Semester {s.semester}</p>
                                </div>
                                <button className="erp-btn-ghost text-xs py-1 px-3" onClick={() => onNavigate('attendance')}>
                                    Take Attendance →
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

// ── Attendance Marking Sheet (with Integrated Portion & 24hr rule) ───────────
function FacultyAttendance() {
    const { session } = useAuth()
    const [dept, setDept] = useState('Computer Science')
    const [year, setYear] = useState('3')
    const [subject, setSubject] = useState('s-1') // Data Structures
    const [date, setDate] = useState(new Date().toISOString().split('T')[0])
    const [loaded, setLoaded] = useState(false)

    // Integrated portion state from planning
    const facultyPlans = mockDb.planning.getByFaculty(session?.user?.id || 'f-1')
    const currentSubjectPlan = facultyPlans.find(p => p.subject_id === subject)
    const availableUnits = currentSubjectPlan?.units || []

    const [portionUnit, setPortionUnit] = useState('1')
    const [portionTopic, setPortionTopic] = useState('')
    const [portionHours, setPortionHours] = useState('1')

    // Find topics for selected unit
    const activeUnitData = availableUnits.find(u => u.unit_number.toString() === portionUnit)
    const availableTopics = activeUnitData?.topics || []

    type Status = 'present' | 'absent' | 'od'
    const [status, setStatus] = useState<Record<string, Status>>({})

    const students = mockDb.users.getStudents()
    const subjects = mockDb.subjects.getAll()
    const isFrozen = mockDb.attendance.isFrozen(date)

    const handleLoad = () => {
        setLoaded(true)
        // Reset status to present by default when loaded
        setStatus(Object.fromEntries(students.map(s => [s.id, 'present' as Status])))
    }

    const handleSubmit = () => {
        if (isFrozen) {
            alert('Cannot modify attendance older than 24 hours. Please contact Super Admin.')
            return
        }

        // Audit log attendance
        mockDb.audit.log(
            'attendance_marked',
            session?.user?.id ?? 'f-1',
            `Marked attendance and updated portion for ${subjects.find(s => s.id === subject)?.name} on ${date} `
        )

        alert('Attendance and Portion tracked successfully!')
        setLoaded(false)
        setStatus({})
    }

    return (
        <div>
            <div className="page-header">
                <h1>Mark Attendance</h1>
                <p>Track student presence and syllabus progression</p>
            </div>

            <div className="erp-card p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div>
                        <label className="erp-label">Date</label>
                        <input
                            type="date"
                            className="erp-input w-full"
                            value={date}
                            onChange={e => { setDate(e.target.value); setLoaded(false) }}
                        />
                    </div>
                    <div>
                        <label className="erp-label">Department</label>
                        <select className="erp-input w-full" value={dept} onChange={e => { setDept(e.target.value); setLoaded(false) }}>
                            <option>Computer Science</option>
                            <option>Electronics</option>
                            <option>Mechanical</option>
                        </select>
                    </div>
                    <div>
                        <label className="erp-label">Year</label>
                        <select className="erp-input w-full" value={year} onChange={e => { setYear(e.target.value); setLoaded(false) }}>
                            {['1', '2', '3', '4'].map(y => <option key={y}>{y}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="erp-label">Subject</label>
                        <select className="erp-input w-full" value={subject} onChange={e => { setSubject(e.target.value); setLoaded(false) }}>
                            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                    <div className="flex items-end">
                        <button className="erp-btn-primary w-full justify-center" onClick={handleLoad}>Load</button>
                    </div>
                </div>

                {isFrozen && (
                    <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3 text-red-600 text-sm font-semibold">
                        <i className="fas fa-lock"></i>
                        <span>This date is past the 24-hour edit window. Attendance is frozen.</span>
                    </div>
                )}
            </div>

            {loaded && (
                <div className="space-y-6">
                    {/* Attendance Table */}
                    <div className="section-card">
                        <div className="section-card-header">
                            <h3>Attendance Sheet – {subjects.find(s => s.id === subject)?.name}</h3>
                        </div>
                        <div className="section-card-body overflow-x-auto">
                            <table className="erp-table">
                                <thead><tr><th>Reg No</th><th>Student Name</th><th>Status</th></tr></thead>
                                <tbody>
                                    {students.map(s => (
                                        <tr key={s.id}>
                                            <td className="font-mono text-sm">{s.reg_no}</td>
                                            <td className="font-semibold">{s.name}</td>
                                            <td>
                                                <div className="flex gap-2">
                                                    {(['present', 'absent', 'od'] as Status[]).map(opt => (
                                                        <button
                                                            key={opt}
                                                            disabled={isFrozen}
                                                            onClick={() => setStatus(prev => ({ ...prev, [s.id]: opt }))}
                                                            className={`px - 3 py - 1.5 rounded - lg text - xs font - bold border - 2 transition - all disabled: opacity - 50 disabled: cursor - not - allowed ${status[s.id] === opt
                                                                ? opt === 'present' ? 'bg-msajce-dark border-msajce-dark text-white shadow-md'
                                                                    : opt === 'absent' ? 'bg-msajce-red border-msajce-red text-white shadow-md'
                                                                        : 'bg-blue-500 border-blue-500 text-white shadow-md'
                                                                : 'border-slate-200 text-slate-500 hover:border-slate-400'
                                                                } `}
                                                        >
                                                            {opt === 'present' ? 'P' : opt === 'absent' ? 'A' : 'OD'}
                                                        </button>
                                                    ))}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Integrated Portion Section */}
                    <div className="section-card bg-[#F4F6F8]">
                        <div className="section-card-header bg-white border-b border-slate-100">
                            <h3><i className="fas fa-book-open mr-2 text-msajce-dark"></i>Portion Completed Today</h3>
                        </div>
                        <div className="section-card-body">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="erp-label">Unit</label>
                                    <select className="erp-input w-full" value={portionUnit} onChange={e => { setPortionUnit(e.target.value); setPortionTopic('') }} disabled={isFrozen}>
                                        {availableUnits.length > 0 ? (
                                            availableUnits.map(u => <option key={u.id} value={u.unit_number}>Unit {u.unit_number}: {u.title}</option>)
                                        ) : (
                                            [1, 2, 3, 4, 5].map(u => <option key={u} value={u}>Unit {u}</option>)
                                        )}
                                    </select>
                                </div>
                                <div>
                                    <label className="erp-label">Topic Covered</label>
                                    <select
                                        className="erp-input w-full"
                                        value={portionTopic}
                                        onChange={e => {
                                            setPortionTopic(e.target.value)
                                            // Auto-set hours based on selected topic
                                            const topic = availableTopics.find(t => t.name === e.target.value)
                                            if (topic) setPortionHours(topic.hours.toString())
                                        }}
                                        disabled={isFrozen}
                                    >
                                        <option value="">Select Topic...</option>
                                        {availableTopics.map((t) => (
                                            <option key={t.id} value={t.name}>{t.name} ({t.hours} hrs)</option>
                                        ))}
                                    </select>
                                    {availableTopics.length === 0 && (
                                        <p className="text-[10px] text-amber-600 mt-1 font-bold italic">
                                            <i className="fas fa-exclamation-triangle mr-1"></i>
                                            No topics planned for this unit. Please add them in Planning section.
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label className="erp-label">Hours Completed</label>
                                    <select className="erp-input w-full" value={portionHours} onChange={e => setPortionHours(e.target.value)} disabled={isFrozen}>
                                        <option value="1">1 Hour</option>
                                        <option value="2">2 Hours</option>
                                        <option value="3">3 Hours</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <button className="erp-btn-primary" onClick={handleSubmit} disabled={isFrozen}>
                            <i className="fas fa-check-circle mr-2"></i> Submit Attendance & Portion
                        </button>
                        <button className="erp-btn-ghost" onClick={() => setStatus(Object.fromEntries(students.map(s => [s.id, 'present' as Status])))} disabled={isFrozen}>
                            Mark All Present
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

// ── Portion Update ───────────────────────────────────────────────────────────
function FacultyPortion() {
    const portions = mockDb.portion.getAll()
    const subjects = mockDb.subjects.getAll()
    return (
        <div>
            <div className="page-header"><h1>Overall Portion Tracking</h1><p>Monitor syllabus completion status</p></div>
            <div className="section-card">
                <div className="section-card-header"><h3>Subject-wise Completion</h3></div>
                <div className="section-card-body space-y-4">
                    {portions.map(p => {
                        const subj = subjects.find(s => s.id === p.subject_id)
                        return (
                            <div key={p.id} className="p-4 border border-slate-100 rounded-xl">
                                <div className="flex justify-between items-center mb-2">
                                    <div>
                                        <p className="font-bold text-slate-800">{subj?.name}</p>
                                        <p className="text-xs text-slate-500">{subj?.code} · Units {p.units_completed}/{p.total_units} completed</p>
                                    </div>
                                    <span className="text-2xl font-black text-msajce-dark">{p.percentage}%</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-2 mb-2">
                                    <div className="bg-msajce-dark h-2 rounded-full" style={{ width: `${p.percentage}% ` }} />
                                </div>
                                <p className="text-xs text-amber-600 font-semibold"><i className="fas fa-hourglass-half mr-1"></i> Remaining: {p.topics_remaining}</p>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}

// ── Enhanced Student Info ────────────────────────────────────────────────────
function FacultyStudentInfo() {
    const [yearFilter, setYearFilter] = useState<string>('all')
    const [selectedStudent, setSelectedStudent] = useState<any | null>(null)

    // Use mockDb filter to get students by year
    const allStudents = mockDb.users.getStudents()
    const students = yearFilter === 'all' ? allStudents : allStudents.filter(s => s.year?.toString() === yearFilter)

    if (selectedStudent) {
        // Find attendance details for student profile
        const pct = mockDb.attendance.getStudentPercentage(selectedStudent.id)

        return (
            <div>
                <div className="page-header flex justify-between items-center">
                    <div>
                        <h1>Student Profile</h1>
                        <p>Detailed view</p>
                    </div>
                    <button onClick={() => setSelectedStudent(null)} className="erp-btn-ghost py-1.5 px-3 text-sm">
                        <i className="fas fa-arrow-left mr-2"></i> Back to List
                    </button>
                </div>

                <div className="erp-card p-8 max-w-3xl">
                    <div className="flex items-center gap-6 mb-8 border-b border-slate-100 pb-8">
                        <div className="w-24 h-24 bg-msajce-mint/30 border-2 border-msajce-mint rounded-2xl flex items-center justify-center flex-shrink-0">
                            <span className="text-msajce-dark text-4xl font-black">{selectedStudent.name?.[0]}</span>
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-msajce-dark mb-1">{selectedStudent.name}</h2>
                            <p className="text-slate-500 font-semibold text-lg">{selectedStudent.reg_no}</p>
                            <span className="inline-block mt-2 px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-full">
                                {selectedStudent.department} · Year {selectedStudent.year} · Section {selectedStudent.section || 'A'}
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <h3 className="font-bold text-slate-800 border-b border-slate-100 pb-2">Contact Info</h3>
                            <div className="flex items-center gap-3">
                                <i className="fas fa-mobile-alt text-slate-400 w-5"></i>
                                <div><p className="text-xs text-slate-500">Student Mobile</p><p className="font-semibold text-sm">{selectedStudent.mobile || '9876543210'}</p></div>
                            </div>
                            <div className="flex items-center gap-3">
                                <i className="fas fa-user-friends text-slate-400 w-5"></i>
                                <div><p className="text-xs text-slate-500">Parent Mobile</p><p className="font-semibold text-sm">{selectedStudent.parent_mobile || '9876543211'}</p></div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h3 className="font-bold text-slate-800 border-b border-slate-100 pb-2">Academic Performance</h3>
                            <div className="flex items-center gap-4">
                                <div className={`w - 16 h - 16 rounded - full border - 4 flex items - center justify - center ${parseFloat(pct) >= 75 ? 'border-msajce-mint text-[#0E5C43]' : 'border-red-400 text-red-500'} `}>
                                    <span className="font-black text-sm">{pct}%</span>
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-700">Cumulative Attendance</p>
                                    <p className={`text - xs font - bold ${parseFloat(pct) >= 75 ? 'text-[#0E5C43]' : 'text-red-500'} `}>
                                        {parseFloat(pct) >= 75 ? '✓ Good Standing' : '⚠ Critical Alert'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div>
            <div className="page-header flex justify-between items-end">
                <div>
                    <h1>Student Directory</h1>
                    <p>Search and view detailed student profiles</p>
                </div>
                <div>
                    <select
                        className="erp-input text-sm py-1.5 px-3 bg-white"
                        value={yearFilter}
                        onChange={e => setYearFilter(e.target.value)}
                    >
                        <option value="all">All Years</option>
                        <option value="1">Year 1</option>
                        <option value="2">Year 2</option>
                        <option value="3">Year 3</option>
                        <option value="4">Year 4</option>
                    </select>
                </div>
            </div>

            <div className="section-card">
                <div className="section-card-body p-0">
                    <table className="erp-table m-0">
                        <thead><tr><th>Reg No</th><th>Name</th><th>Dept</th><th>Year</th><th>Action</th></tr></thead>
                        <tbody>
                            {students.map(s => (
                                <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="font-mono text-sm text-slate-500">{s.reg_no}</td>
                                    <td className="font-bold text-slate-800">{s.name}</td>
                                    <td className="text-sm font-medium">{s.department}</td>
                                    <td className="text-sm">Year {s.year}</td>
                                    <td>
                                        <button
                                            className="text-msajce-dark hover:text-[#0E5C43] font-semibold text-xs py-1 px-3 bg-msajce-mint/30 hover:bg-msajce-mint rounded-lg transition-colors"
                                            onClick={() => setSelectedStudent(s)}
                                        >
                                            View Profile
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {students.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="text-center py-8 text-slate-500">No students found matching the criteria.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

// ── Faculty Upload Notes ───────────────────────────────────────────────────────
function FacultyUploadNotes() {
    const { session } = useAuth()
    const [department, setDepartment] = useState(session?.user?.department || 'Computer Science')
    const [year, setYear] = useState('1')
    const [subject, setSubject] = useState('')
    const [file, setFile] = useState<File | null>(null)
    const [notes, setNotes] = useState<any[]>([])
    const [isUploading, setIsUploading] = useState(false)

    const subjects = mockDb.subjects.getAll()

    const uploadNotes = () => {
        if (!file || !subject) {
            toast.error('Please select subject and file.')
            return
        }
        setIsUploading(true)
        setTimeout(() => {
            const newNote = {
                id: `note-${Date.now()}`,
                department,
                year,
                subject: subjects.find(s => s.id === subject)?.name || subject,
                fileName: file.name,
                uploadedAt: new Date().toISOString().split('T')[0]
            }
            setNotes(prev => [newNote, ...prev])
            setFile(null)
            setIsUploading(false)
            toast.success('Notes uploaded successfully')
        }, 1000)
    }

    return (
        <div>
            <div className="page-header">
                <h1>Material Upload</h1>
                <p>Distribute notes and study materials to students</p>
            </div>

            <div className="erp-card p-6 mb-8 border-l-4 border-l-msajce-mint">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                    <div>
                        <label className="erp-label">Department</label>
                        <select className="erp-input w-full" value={department} onChange={e => setDepartment(e.target.value)}>
                            <option>Computer Science</option>
                            <option>Electronics</option>
                        </select>
                    </div>
                    <div>
                        <label className="erp-label">Year</label>
                        <select className="erp-input w-full" value={year} onChange={e => setYear(e.target.value)}>
                            {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="erp-label">Subject</label>
                        <select className="erp-input w-full" value={subject} onChange={e => setSubject(e.target.value)}>
                            <option value="">Select subject...</option>
                            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="erp-label">Select File (PDF/Docs)</label>
                        <input type="file" className="erp-input w-full p-1.5" onChange={e => setFile(e.target.files?.[0] || null)} />
                    </div>
                </div>
                <div className="flex justify-end">
                    <button className="erp-btn-primary" onClick={uploadNotes} disabled={isUploading}>
                        {isUploading ? <><i className="fas fa-spinner fa-spin mr-2"></i> Uploading...</> : <><i className="fas fa-upload mr-2"></i> Upload Document</>}
                    </button>
                </div>
            </div>

            <div className="section-card">
                <div className="section-card-header bg-slate-50">
                    <h3>Recent Uploads</h3>
                </div>
                <div className="section-card-body p-0">
                    {notes.length === 0 ? (
                        <div className="p-8 text-center text-slate-500 font-semibold italic">
                            <i className="fas fa-folder-open text-3xl mb-3 text-slate-300 block"></i>
                            Data will appear here once available.
                        </div>
                    ) : (
                        <table className="erp-table m-0">
                            <thead><tr><th>Date</th><th>Subject</th><th>File Name</th><th>Dept/Year</th></tr></thead>
                            <tbody>
                                {notes.map(n => (
                                    <tr key={n.id}>
                                        <td className="text-sm font-semibold">{n.uploadedAt}</td>
                                        <td className="font-bold text-slate-800">{n.subject}</td>
                                        <td className="text-sm text-blue-600 font-medium">
                                            <i className="fas fa-file-pdf mr-2 text-red-500"></i>
                                            {n.fileName}
                                        </td>
                                        <td className="text-xs text-slate-500">{n.department} - Year {n.year}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    )
}

// ── Faculty Announcements ────────────────────────────────────────────────────
function FacultyAnnouncements() {
    const { session } = useAuth()
    const [department, setDepartment] = useState(session?.user?.department || 'Computer Science')
    const [year, setYear] = useState('all')
    const [message, setMessage] = useState('')
    const [announcements, setAnnouncements] = useState<any[]>([])
    const [isSending, setIsSending] = useState(false)

    const sendFacultyAnnouncement = () => {
        if (!message.trim()) {
            toast.error('Message cannot be empty')
            return
        }
        setIsSending(true)
        setTimeout(() => {
            const newAnn = {
                id: `fa-${Date.now()}`,
                department,
                year,
                message,
                sentAt: new Date().toISOString()
            }
            setAnnouncements(prev => [newAnn, ...prev])
            setMessage('')
            setIsSending(false)
            toast.success('Announcement sent successfully')
        }, 800)
    }

    return (
        <div>
            <div className="page-header">
                <h1>Faculty Announcements</h1>
                <p>Broadcast messages to your specific students</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                    <div className="erp-card p-6">
                        <div className="grid grid-cols-2 gap-4 mb-4">
                            <div>
                                <label className="erp-label">Target Department</label>
                                <select className="erp-input w-full" value={department} onChange={e => setDepartment(e.target.value)}>
                                    <option>Computer Science</option>
                                    <option>Electronics</option>
                                    <option>IT</option>
                                </select>
                            </div>
                            <div>
                                <label className="erp-label">Target Year</label>
                                <select className="erp-input w-full" value={year} onChange={e => setYear(e.target.value)}>
                                    <option value="all">Every Year</option>
                                    <option value="1">Year 1</option>
                                    <option value="2">Year 2</option>
                                    <option value="3">Year 3</option>
                                    <option value="4">Year 4</option>
                                </select>
                            </div>
                        </div>
                        <div className="mb-4">
                            <label className="erp-label">Announcement Message</label>
                            <textarea
                                className="erp-input w-full h-32"
                                placeholder="Type your instruction or message for the students..."
                                value={message}
                                onChange={e => setMessage(e.target.value)}
                            />
                        </div>
                        <div className="flex justify-between items-center">
                            <p className="text-xs font-semibold text-amber-600">
                                <i className="fas fa-info-circle mr-1"></i>
                                This will send a notification to the mobile app of all targets.
                            </p>
                            <button className="erp-btn-primary" onClick={sendFacultyAnnouncement} disabled={isSending}>
                                {isSending ? <><i className="fas fa-paper-plane fa-spin mr-2"></i> Sending...</> : <><i className="fas fa-bullhorn mr-2"></i> Send Announcement</>}
                            </button>
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="section-card h-full flex flex-col">
                        <div className="section-card-header bg-slate-50">
                            <h3><i className="fas fa-history mr-2"></i> Your Past Broadcasts</h3>
                        </div>
                        <div className="flex-1 overflow-y-auto max-h-[400px]">
                            {announcements.length === 0 ? (
                                <div className="p-8 text-center text-slate-500 font-semibold italic text-sm">
                                    Data will appear here once available.
                                </div>
                            ) : (
                                <div className="p-4 space-y-3">
                                    {announcements.map(a => (
                                        <div key={a.id} className="p-3 bg-white border border-slate-100 rounded-lg shadow-sm">
                                            <p className="text-xs font-bold text-msajce-dark mb-1">Target: {a.department} {a.year === 'all' ? '(All Years)' : `(Year ${a.year})`}</p>
                                            <p className="text-sm text-slate-700 italic">"{a.message}"</p>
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

// ── FacultyPage (Main) ───────────────────────────────────────────────────────
interface FacultyPageProps {
    contentOnly?: boolean
    activeSection?: string
    onNavigate?: (s: string) => void
    isShared?: boolean
}

export default function FacultyPage({ contentOnly, activeSection: externalSection, onNavigate: externalNavigate }: FacultyPageProps) {
    const [localSection, setLocalSection] = useState('dashboard')

    const activeSection = externalSection || localSection
    const onNavigate = externalNavigate || setLocalSection

    const renderSection = () => {
        switch (activeSection) {
            case 'dashboard': return <FacultyDashboard onNavigate={onNavigate} />
            case 'planning': return <PlanningSection />
            case 'attendance': return <FacultyAttendance />
            case 'internalMarks': return <InternalMarksSection userRole="faculty" />

            case 'examination': return <ExaminationSection userRole="faculty" />
            case 'facultyHR': return <FacultyHRSection userRole="faculty" />
            case 'portion': return <FacultyPortion />
            case 'studentInfo': return <FacultyStudentInfo />
            case 'reports': return <ReportsSection />
            case 'uploadNotes': return <FacultyUploadNotes />
            case 'announcements': return <FacultyAnnouncements />
            default: return <FacultyDashboard onNavigate={onNavigate} />
        }
    }

    if (contentOnly) {
        return <div className="animate-in fade-in duration-500">{renderSection()}</div>
    }

    return (
        <DashboardLayout activeSection={activeSection} onNavigate={onNavigate}>
            {renderSection()}
        </DashboardLayout>
    )
}
