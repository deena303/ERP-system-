import { useState, useRef } from 'react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { mockDb } from '../data/mockData'
import { useAuth } from '../context/AuthContext'
import type { UserRole } from '../types/database'
import FeeManagementSection from '../components/shared/FeeManagementSection'
import AdmissionSection from '../components/shared/AdmissionSection'
import AcademicLifecycleSection from '../components/shared/AcademicLifecycleSection'
import AnalyticsDashboard from '../components/shared/AnalyticsDashboard'
import ReportsEngine from '../components/shared/ReportsEngine'
import * as XLSX from 'xlsx'
import toast from 'react-hot-toast'

// ── Dashboard ────────────────────────────────────────────────────────────────
function SuperAdminDashboard({ onNavigate }: { onNavigate: (s: string) => void }) {
    const { session } = useAuth()

    return (
        <div>
            <div className="page-header flex justify-between items-center">
                <div>
                    <h1>System Control, <span className="text-amber-600">{session?.user?.name}</span></h1>
                    <p>Super Admin Portal | Maximum Authority</p>
                </div>
                <div className="bg-red-50 text-red-700 px-4 py-2 rounded-xl text-sm font-bold border border-red-200">
                    <i className="fas fa-exclamation-circle mr-2"></i>Global Access Enabled
                </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                {[
                    { label: 'Manage Faculty', icon: 'fa-user-cog', section: 'facultyMgmt', color: 'bg-blue-50 text-blue-700' },
                    { label: 'Modify Attendance', icon: 'fa-user-edit', section: 'modifyAttendance', color: 'bg-red-50 text-red-700 border border-red-100 shadow-sm shadow-red-100' },
                    { label: 'Audit Logs', icon: 'fa-clipboard-list', section: 'auditLogs', color: 'bg-amber-50 text-amber-800' },
                    { label: 'System Settings', icon: 'fa-cogs', section: 'systemSettings', color: 'bg-slate-100 text-slate-700' },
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

            {/* 4️⃣ Website Visit Analytics UI */}
            <div className="mb-8">
                <SuperAdminVisitAnalytics />
            </div>

            <div className="section-card border-msajce-dark shadow-lg">
                <div className="section-card-header bg-msajce-dark text-white">
                    <h3 className="text-white">Recent Security Logs</h3>
                </div>
                <div className="section-card-body p-0">
                    <table className="erp-table m-0">
                        <thead><tr><th>Timestamp</th><th>Action</th><th>User ID</th></tr></thead>
                        <tbody>
                            {mockDb.audit.getAll().slice(0, 5).map(l => (
                                <tr key={l.id} className="hover:bg-slate-50">
                                    <td className="text-xs text-slate-500 font-mono">{new Date(l.timestamp).toLocaleString()}</td>
                                    <td className="font-semibold text-sm">
                                        <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-600 text-[10px] font-bold uppercase mr-2">{l.action}</span>
                                        <span className="text-slate-700">{l.details}</span>
                                    </td>
                                    <td className="text-xs font-mono">{l.user_id}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
                        <button className="text-sm text-msajce-dark font-bold hover:underline" onClick={() => onNavigate('auditLogs')}>
                            View All Audit Logs →
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

// ── Website Visit Analytics ────────────────────────────────────────────────────
function SuperAdminVisitAnalytics() {
    const [visits, setVisits] = useState({ total: 10452, student: 8200, faculty: 1205, hod: 47 }); // Placeholder state
    return (
        <div>
            <h3 className="text-sm font-bold text-slate-600 uppercase tracking-wider mb-3">Website Visit Analytics</h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="erp-card p-4 bg-white border-none shadow-sm shadow-slate-200">
                    <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Total Visits</p>
                    <h3 className="text-2xl font-black text-slate-800">{visits.total.toLocaleString()}</h3>
                </div>
                <div className="erp-card p-4 bg-white border-none shadow-sm shadow-slate-200">
                    <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Student Visits</p>
                    <h3 className="text-2xl font-black text-blue-700">{visits.student.toLocaleString()}</h3>
                </div>
                <div className="erp-card p-4 bg-white border-none shadow-sm shadow-slate-200">
                    <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Faculty Visits</p>
                    <h3 className="text-2xl font-black text-msajce-mint">{visits.faculty.toLocaleString()}</h3>
                </div>
                <div className="erp-card p-4 bg-white border-none shadow-sm shadow-slate-200">
                    <p className="text-[10px] font-black uppercase text-slate-400 mb-1">HOD Visits</p>
                    <h3 className="text-2xl font-black text-purple-700">{visits.hod.toLocaleString()}</h3>
                </div>
            </div>
        </div>
    )
}

// ── Faculty Row Type ─────────────────────────────────────────────────────────
interface FacultyRow {
    name: string
    email: string
    role: string
    department?: string
}

const FACULTY_MAX_FILE_SIZE_MB = 10
const FACULTY_ALLOWED_TYPES = [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel',
]

function mapFacultyHeader(header: string): keyof FacultyRow | null {
    const normalized = header.toString().trim().toLowerCase().replace(/[\s_\-]+/g, '_')
    if (['name', 'faculty_name', 'full_name', 'fullname'].includes(normalized)) return 'name'
    if (['email', 'email_id', 'email_address', 'mail'].includes(normalized)) return 'email'
    if (['role', 'designation', 'position', 'title'].includes(normalized)) return 'role'
    if (['department', 'dept', 'branch'].includes(normalized)) return 'department'
    return null
}

async function parseFacultyXlsx(file: File): Promise<{ rows: FacultyRow[]; errors: string[] }> {
    const errors: string[] = []
    const rows: FacultyRow[] = []

    try {
        const buffer = await file.arrayBuffer()
        const workbook = XLSX.read(buffer, { type: 'array' })

        if (workbook.SheetNames.length === 0) {
            return { rows: [], errors: ['The Excel file contains no sheets'] }
        }

        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' })

        if (jsonData.length === 0) {
            return { rows: [], errors: ['The Excel file contains no data rows'] }
        }

        const firstRow = jsonData[0]
        const headerMapping: Record<string, keyof FacultyRow> = {}
        let hasName = false
        let hasEmail = false

        for (const key of Object.keys(firstRow)) {
            const field = mapFacultyHeader(key)
            if (field) {
                headerMapping[key] = field
                if (field === 'name') hasName = true
                if (field === 'email') hasEmail = true
            }
        }

        if (!hasName || !hasEmail) {
            const keys = Object.keys(firstRow)
            if (keys.length >= 2) {
                headerMapping[keys[0]] = 'name'
                headerMapping[keys[1]] = 'email'
                if (keys.length >= 3) headerMapping[keys[2]] = 'role'
                if (keys.length >= 4) headerMapping[keys[3]] = 'department'
                errors.push('Headers not recognized. Using positional mapping: Col1=Name, Col2=Email, Col3=Role, Col4=Department')
            } else {
                return { rows: [], errors: ['Could not identify required columns (Name, Email). Ensure headers are present.'] }
            }
        }

        const seenEmails = new Set<string>()
        for (let i = 0; i < jsonData.length; i++) {
            const raw = jsonData[i]
            const faculty: FacultyRow = { name: '', email: '', role: 'Faculty' }

            for (const [key, field] of Object.entries(headerMapping)) {
                const value = String(raw[key] ?? '').trim()
                if (field === 'name') faculty.name = value
                else if (field === 'email') faculty.email = value
                else if (field === 'role') faculty.role = value || 'Faculty'
                else if (field === 'department') faculty.department = value
            }

            if (!faculty.name || faculty.name.length === 0) {
                errors.push(`Row ${i + 1}: Faculty name is required`)
                continue
            }
            if (!faculty.email || faculty.email.length === 0) {
                errors.push(`Row ${i + 1}: Email is required`)
                continue
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(faculty.email)) {
                errors.push(`Row ${i + 1}: Invalid email "${faculty.email}"`)
                continue
            }
            if (seenEmails.has(faculty.email.toLowerCase())) {
                errors.push(`Row ${i + 1}: Duplicate email "${faculty.email}" skipped`)
                continue
            }

            seenEmails.add(faculty.email.toLowerCase())
            rows.push(faculty)
        }
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error reading Excel file'
        return { rows: [], errors: [`Failed to parse Excel file: ${message}`] }
    }

    return { rows, errors }
}

// ── Faculty Management UI ────────────────────────────────────────────────────
function SuperAdminFacultyManagement() {
    // Faculty Management UI State
    const [data, setData] = useState<{ id: string; name: string; email: string; department: string; role: string }[]>([])
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [formData, setFormData] = useState({ name: '', email: '', password: '', department: 'Computer Science', role: 'Faculty' })
    const [editId, setEditId] = useState<string | null>(null)

    // Bulk Faculty Upload UI State
    const [uploadedFile, setUploadedFile] = useState<File | null>(null)
    const [previewTable, setPreviewTable] = useState<FacultyRow[]>([])
    const [uploadErrors, setUploadErrors] = useState<string[]>([])
    const [isParsingFile, setIsParsingFile] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const createFaculty = (e: React.FormEvent) => {
        e.preventDefault();
        setData([...data, { id: Date.now().toString(), ...formData }])
        setIsModalOpen(false)
    }
    const updateData = (e: React.FormEvent) => {
        e.preventDefault();
        setData(data.map(d => d.id === editId ? { ...d, ...formData } : d))
        setIsModalOpen(false)
    }
    const deleteData = (id: string) => { setData(data.filter(d => d.id !== id)) }

    const uploadFacultyExcel = () => {
        if (previewTable.length === 0) return;
        setData([...data, ...previewTable.map((p, i) => ({ id: `e-${Date.now()}-${i}`, name: p.name, email: p.email, department: p.department || 'Unassigned', role: p.role }))])
        toast.success(`Successfully uploaded ${previewTable.length} faculty member${previewTable.length > 1 ? 's' : ''}!`)
        setUploadedFile(null); setPreviewTable([]); setUploadErrors([])
        if (fileInputRef.current) fileInputRef.current.value = ''
    }

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        setUploadedFile(null)
        setPreviewTable([])
        setUploadErrors([])

        if (!e.target.files || e.target.files.length === 0) return
        const file = e.target.files[0]

        // Validate file type
        if (!FACULTY_ALLOWED_TYPES.includes(file.type) && !file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
            toast.error('Invalid file type. Please upload an .xlsx or .xls file.')
            return
        }

        // Validate file size
        if (file.size > FACULTY_MAX_FILE_SIZE_MB * 1024 * 1024) {
            toast.error(`File too large. Maximum size is ${FACULTY_MAX_FILE_SIZE_MB}MB.`)
            return
        }

        if (file.size === 0) {
            toast.error('The selected file is empty.')
            return
        }

        setUploadedFile(file)
        setIsParsingFile(true)

        try {
            const { rows, errors } = await parseFacultyXlsx(file)
            setPreviewTable(rows)
            setUploadErrors(errors)

            if (rows.length > 0) {
                toast.success(`Parsed ${rows.length} faculty record${rows.length > 1 ? 's' : ''} from Excel`)
            } else {
                toast.error('No valid faculty records found in the file')
            }

            if (errors.length > 0) {
                toast(`${errors.length} warning${errors.length > 1 ? 's' : ''} during parsing`, { icon: '\u26a0\ufe0f' })
            }
        } catch {
            toast.error('Failed to read the Excel file. It may be corrupted.')
        } finally {
            setIsParsingFile(false)
        }
    }

    const openEditModal = (faculty: any) => {
        setEditId(faculty.id)
        setFormData({ name: faculty.name, email: faculty.email || '', password: '', department: faculty.department || 'Computer Science', role: faculty.role || 'Faculty' })
        setIsModalOpen(true)
    }

    const openAddModal = () => {
        setEditId(null)
        setFormData({ name: '', email: '', password: '', department: 'Computer Science', role: 'Faculty' })
        setIsModalOpen(true)
    }

    return (
        <div>
            <div className="page-header flex justify-between items-end">
                <div>
                    <h1>Faculty Management</h1>
                    <p>Manage institution faculty and administrative roles</p>
                </div>
                <button onClick={openAddModal} className="erp-btn-primary">
                    <i className="fas fa-plus mr-2"></i> Add Faculty
                </button>
            </div>

            {/* Bulk Upload UI */}
            <div className="erp-card p-6 mb-8 bg-blue-50/50 border border-blue-100 flex flex-col gap-4">
                <h3 className="font-bold text-blue-900"><i className="fas fa-file-excel mr-2 text-green-600"></i>Bulk Faculty Upload</h3>
                <p className="text-xs text-slate-500">Upload an Excel file with columns: Name, Email, Role, Department (max {FACULTY_MAX_FILE_SIZE_MB}MB)</p>
                <div className="flex items-center gap-4">
                    <label className="erp-btn-ghost bg-white border-blue-200 cursor-pointer">
                        <i className="fas fa-upload mr-2"></i> Import Excel
                        <input ref={fileInputRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={handleFileChange} />
                    </label>
                    {uploadedFile && (
                        <div className="flex items-center gap-3">
                            <span className="text-sm font-semibold text-slate-700">
                                <i className="fas fa-file-excel mr-1 text-green-600"></i>
                                {uploadedFile.name}
                                <span className="text-slate-400 ml-1">({(uploadedFile.size / 1024).toFixed(1)} KB)</span>
                            </span>
                            <button onClick={() => { setUploadedFile(null); setPreviewTable([]); setUploadErrors([]); if (fileInputRef.current) fileInputRef.current.value = '' }} className="text-xs text-red-500 hover:text-red-700 font-semibold">
                                <i className="fas fa-times mr-1"></i>Remove
                            </button>
                        </div>
                    )}
                    {isParsingFile && (
                        <span className="text-sm text-slate-500"><i className="fas fa-circle-notch fa-spin mr-2"></i>Parsing...</span>
                    )}
                </div>

                {uploadErrors.length > 0 && (
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                        <h4 className="text-xs font-bold text-amber-800 mb-1">
                            <i className="fas fa-exclamation-triangle mr-1"></i>
                            {uploadErrors.length} Warning{uploadErrors.length > 1 ? 's' : ''}
                        </h4>
                        <ul className="text-xs text-amber-700 space-y-0.5 max-h-24 overflow-y-auto">
                            {uploadErrors.map((err, i) => (
                                <li key={i}>- {err}</li>
                            ))}
                        </ul>
                    </div>
                )}

                {previewTable.length > 0 && (
                    <div className="mt-2">
                        <p className="text-xs font-bold text-slate-500 mb-2 uppercase">Preview Data ({previewTable.length} record{previewTable.length > 1 ? 's' : ''})</p>
                        <div className="overflow-x-auto">
                            <table className="erp-table m-0">
                                <thead><tr><th>#</th><th>Name</th><th>Email</th><th>Role</th><th>Department</th></tr></thead>
                                <tbody>
                                    {previewTable.slice(0, 10).map((r, i) => (
                                        <tr key={i}>
                                            <td className="text-xs text-slate-400">{i + 1}</td>
                                            <td className="font-bold text-slate-800">{r.name}</td>
                                            <td>{r.email}</td>
                                            <td><span className="badge-blue py-1">{r.role}</span></td>
                                            <td>{r.department || 'Unassigned'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {previewTable.length > 10 && (
                            <p className="text-xs text-slate-400 mt-1">Showing first 10 of {previewTable.length}</p>
                        )}
                        <button onClick={uploadFacultyExcel} className="erp-btn-primary mt-4 bg-green-600 hover:bg-green-700">
                            <i className="fas fa-cloud-upload-alt mr-2"></i>Upload {previewTable.length} Faculty
                        </button>
                    </div>
                )}
            </div>

            {/* Faculty List */}
            <div className="section-card">
                <div className="section-card-header"><h3>Active Faculty</h3></div>
                <div className="section-card-body p-0">
                    <table className="erp-table m-0">
                        <thead><tr><th>Name</th><th>Email</th><th>Department</th><th>Role</th><th>Actions</th></tr></thead>
                        <tbody>
                            {data.length === 0 ? (
                                <tr><td colSpan={5} className="text-center py-10 font-medium text-slate-400">Data will appear here once available.</td></tr>
                            ) : data.map(f => (
                                <tr key={f.id} className="hover:bg-slate-50">
                                    <td className="font-bold text-slate-800">{f.name}</td>
                                    <td>{f.email}</td>
                                    <td>{f.department}</td>
                                    <td><span className="badge-blue py-1">{f.role}</span></td>
                                    <td>
                                        <div className="flex gap-2">
                                            <button onClick={() => openEditModal(f)} className="text-blue-600 hover:bg-blue-50 p-1.5 rounded"><i className="fas fa-edit"></i> Edit</button>
                                            <button onClick={() => deleteData(f.id)} className="text-red-500 hover:bg-red-50 p-1.5 rounded"><i className="fas fa-trash"></i> Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-lg">
                        <h2 className="text-xl font-black mb-4">{editId ? 'Edit Faculty' : 'Add Faculty'}</h2>
                        <form onSubmit={editId ? updateData : createFaculty} className="space-y-4">
                            <div><label className="erp-label">Name</label><input type="text" required className="erp-input w-full" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} /></div>
                            <div><label className="erp-label">Email</label><input type="email" required className="erp-input w-full" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} /></div>
                            {!editId && <div><label className="erp-label">Password</label><input type="password" required className="erp-input w-full" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} /></div>}
                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <label className="erp-label">Department</label>
                                    <select className="erp-input w-full" value={formData.department} onChange={e => setFormData({ ...formData, department: e.target.value })}>
                                        <option>Computer Science</option><option>Information Technology</option><option>AIML</option>
                                    </select>
                                </div>
                                <div className="flex-1">
                                    <label className="erp-label">Role</label>
                                    <select className="erp-input w-full" value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })}>
                                        <option>Faculty</option><option>Class Advisor</option><option>HOD</option><option>Vice Principal</option><option>Principal</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="erp-btn-ghost">Cancel</button>
                                <button type="submit" className="erp-btn-primary">Submit</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

// ── Modify Frozen Attendance (Import logic from ExecutiveAdmin) ──────────────
function SuperAdminModifyAttendance() {
    const { session } = useAuth()
    const [regNo, setRegNo] = useState('')
    const [date, setDate] = useState(new Date().toISOString().split('T')[0])
    const [record, setRecord] = useState<any>(null)
    const [reason, setReason] = useState('')

    const handleSearch = () => {
        if (!regNo.trim()) return
        const studentObj = mockDb.users.getStudents().find(s => s.reg_no === regNo)
        if (!studentObj) { setRecord(null); return }
        const dummyRecord = { status: 'absent', frozen: mockDb.attendance.isFrozen(date) }
        setRecord(dummyRecord)
    }

    const handleOverride = (newStatus: 'present' | 'absent' | 'od') => {
        if (!reason.trim()) { alert('A mandatory reason is required for overriding attendance.'); return }
        mockDb.audit.log('attendance_modified', session?.user?.id ?? 'sa-1', `SUPER ADMIN OVERRIDE: Changed attendance for ${regNo} on ${date} from ${record?.status} to ${newStatus}. Reason: ${reason}`)
        alert(`Attendance overridden to ${newStatus.toUpperCase()} successfully. Action logged.`)
        setRecord(null)
        setRegNo('')
        setReason('')
    }

    return (
        <div>
            <div className="page-header">
                <h1>Modify Frozen Attendance</h1>
                <p className="text-msajce-red font-semibold"><i className="fas fa-exclamation-triangle mr-2"></i>Super Admin Override Panel</p>
            </div>
            <div className="erp-card p-6 mb-6 border-t-4 border-red-500">
                <div className="flex gap-4 items-end">
                    <div className="flex-1">
                        <label className="erp-label">Register Number</label>
                        <input type="text" className="erp-input w-full font-mono" value={regNo} onChange={e => setRegNo(e.target.value)} />
                    </div>
                    <div className="flex-1">
                        <label className="erp-label">Date</label>
                        <input type="date" className="erp-input w-full" value={date} onChange={e => setDate(e.target.value)} />
                    </div>
                    <button onClick={handleSearch} className="erp-btn-primary px-8">Find</button>
                </div>
            </div>
            {record && (
                <div className="section-card border-msajce-dark shadow-lg">
                    <div className="section-card-body space-y-4 bg-[#F4F6F8]">
                        <p className="font-bold">Current Status: <span className="uppercase text-red-600">{record.status}</span> (Frozen: {record.frozen ? 'Yes' : 'No'})</p>
                        <input type="text" className="erp-input w-full border-red-200" placeholder="Modification Reason (Required)" value={reason} onChange={e => setReason(e.target.value)} />
                        <div className="flex gap-3">
                            <button onClick={() => handleOverride('present')} className="px-6 py-2 bg-msajce-dark text-white font-bold rounded-lg shadow">Set Present</button>
                            <button onClick={() => handleOverride('od')} className="px-6 py-2 bg-blue-600 text-white font-bold rounded-lg shadow">Set OD</button>
                            <button onClick={() => handleOverride('absent')} className="px-6 py-2 bg-msajce-red text-white font-bold rounded-lg shadow">Set Absent</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

// ── Audit Logs ───────────────────────────────────────────────────────────────
function SuperAdminAuditLogs() {
    const logs = mockDb.audit.getAll()
    return (
        <div>
            <div className="page-header"><h1>System Audit Logs</h1><p>Immutable ledger of administrative actions</p></div>
            <div className="section-card">
                <div className="section-card-header bg-slate-800 text-white flex justify-between items-center">
                    <h3 className="text-white"><i className="fas fa-list-alt mr-2"></i>Global Action Ledger</h3>
                    <span className="text-xs bg-slate-700 px-3 py-1 rounded-full">{logs.length} Records</span>
                </div>
                <div className="section-card-body p-0 overflow-x-auto">
                    <table className="erp-table m-0">
                        <thead><tr><th>Timestamp</th><th>User ID</th><th>Action Type</th><th>Detailed Description</th></tr></thead>
                        <tbody>
                            {logs.map(l => (
                                <tr key={l.id} className="hover:bg-slate-50">
                                    <td className="text-[11px] text-slate-500 font-mono whitespace-nowrap">{new Date(l.timestamp).toLocaleString()}</td>
                                    <td className="text-xs font-bold font-mono text-slate-700">{l.user_id}</td>
                                    <td>
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide
                                            ${l.action === 'attendance_modified' ? 'bg-amber-100 text-amber-800' :
                                                l.action === 'role_change' ? 'bg-purple-100 text-purple-800' :
                                                    l.action === 'login' ? 'bg-green-100 text-green-800' :
                                                        l.action === 'logout' ? 'bg-slate-100 text-slate-600' :
                                                            'bg-blue-100 text-blue-800'}`
                                        }>
                                            {l.action.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="text-sm font-medium text-slate-800 leading-snug max-w-md">{l.details}</td>
                                </tr>
                            ))}
                            {logs.length === 0 && <tr><td colSpan={4} className="text-center py-8 text-slate-500">No audit logs available.</td></tr>}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

// ── System Settings ──────────────────────────────────────────────────────────
function SuperAdminSystemSettings() {
    return (
        <div>
            <div className="page-header"><h1>System Settings</h1><p>Global ERP Configuration Parameters</p></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="erp-card p-6">
                    <h3 className="font-bold text-msajce-dark border-b border-slate-100 pb-2 mb-4">Security Policies</h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <div><p className="font-semibold text-slate-800 text-sm">Attendance Modification Window</p><p className="text-xs text-slate-500">Time allowed before auto-freeze</p></div>
                            <span className="font-black text-msajce-dark bg-msajce-mint/30 px-3 py-1 rounded-lg">24 Hours</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <div><p className="font-semibold text-slate-800 text-sm">Session Timeout</p><p className="text-xs text-slate-500">Auto-logout duration</p></div>
                            <span className="font-black text-slate-600 bg-slate-100 px-3 py-1 rounded-lg border border-slate-200">30 Mins</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <div><p className="font-semibold text-slate-800 text-sm">Force Password Reset</p><p className="text-xs text-slate-500">Require reset after X days</p></div>
                            <span className="font-black text-slate-600 bg-slate-100 px-3 py-1 rounded-lg border border-slate-200">90 Days</span>
                        </div>
                    </div>
                </div>

                <div className="erp-card p-6 border-l-4 border-amber-500">
                    <h3 className="font-bold text-amber-700 border-b border-amber-100 pb-2 mb-4"><i className="fas fa-exclamation-triangle mr-2"></i>Danger Zone</h3>
                    <div className="space-y-4">
                        <button className="w-full text-left p-3 rounded-lg border border-red-200 hover:bg-red-50 transition-colors">
                            <p className="font-bold text-red-700 text-sm">Clear Mock Database</p>
                            <p className="text-xs text-red-500/80 mt-0.5">Resets all data to initial seed templates. Irreversible.</p>
                        </button>
                        <button className="w-full text-left p-3 rounded-lg border border-amber-200 hover:bg-amber-50 transition-colors">
                            <p className="font-bold text-amber-700 text-sm">Export Audit Log (CSV)</p>
                            <p className="text-xs text-amber-600/80 mt-0.5">Download full system audit ledger for external compliance.</p>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

// ── Portal Access (Impersonation) ────────────────────────────────────────────
function SuperAdminPortalAccess() {
    const { startImpersonation } = useAuth()

    const portals: { label: string; role: UserRole; icon: string; desc: string; color: string }[] = [
        { label: 'Student Portal', role: 'student', icon: 'fa-user-graduate', desc: 'View student dashboard, attendance, timetable, and OD requests', color: 'bg-blue-50 text-blue-700 border-blue-200' },
        { label: 'Faculty Portal', role: 'faculty', icon: 'fa-chalkboard-teacher', desc: 'View faculty attendance marking, reports, and planning', color: 'bg-green-50 text-green-700 border-green-200' },
        { label: 'HOD Portal', role: 'hod', icon: 'fa-building', desc: 'View HOD timetable management, department details, and student info', color: 'bg-purple-50 text-purple-700 border-purple-200' },
        { label: 'Junior Admin Portal', role: 'junior-admin', icon: 'fa-user-tie', desc: 'View Vice Principal OD approvals, announcements, and attendance', color: 'bg-amber-50 text-amber-700 border-amber-200' },
        { label: 'Executive Admin Portal', role: 'executive-admin', icon: 'fa-crown', desc: 'View Principal attendance override, OD approvals, and institution metrics', color: 'bg-red-50 text-red-700 border-red-200' },
    ]

    return (
        <div>
            <div className="page-header">
                <h1>Portal Access</h1>
                <p>View any role's portal in impersonation mode</p>
            </div>

            <div className="erp-card p-4 mb-6 bg-amber-50 border border-amber-200">
                <div className="flex items-center gap-3">
                    <i className="fas fa-info-circle text-amber-600 text-lg"></i>
                    <p className="text-sm text-amber-800 font-medium">
                        Clicking a portal below will temporarily switch your view to that role. Your Super Admin session remains active. All impersonation events are logged for audit.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {portals.map(p => (
                    <button
                        key={p.role}
                        onClick={() => startImpersonation(p.role)}
                        className={`erp-card p-6 text-left border ${p.color} hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group`}
                    >
                        <div className="flex items-center gap-4 mb-3">
                            <div className="w-12 h-12 rounded-2xl bg-white/70 flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                                <i className={`fas ${p.icon} text-xl`}></i>
                            </div>
                            <h3 className="font-black text-base">{p.label}</h3>
                        </div>
                        <p className="text-xs opacity-70 font-medium leading-relaxed">{p.desc}</p>
                        <div className="mt-4 flex items-center gap-2 text-xs font-bold opacity-50 group-hover:opacity-90 transition-opacity">
                            <i className="fas fa-eye"></i> View Portal →
                        </div>
                    </button>
                ))}
            </div>
        </div>
    )
}

// ── SuperAdminPage (Main) ────────────────────────────────────────────────────
export default function SuperAdminPage() {
    const [activeSection, setActiveSection] = useState('dashboard')

    const renderSection = () => {
        switch (activeSection) {
            case 'dashboard': return <SuperAdminDashboard onNavigate={setActiveSection} />
            case 'facultyMgmt': return <SuperAdminFacultyManagement />
            case 'modifyAttendance': return <SuperAdminModifyAttendance />
            case 'auditLogs': return <SuperAdminAuditLogs />
            case 'systemSettings': return <SuperAdminSystemSettings />
            case 'feeMgmt': return <FeeManagementSection userRole="super-admin" />
            case 'admissions': return <AdmissionSection userRole="super-admin" />
            case 'academicLifecycle': return <AcademicLifecycleSection />
            case 'analytics': return <AnalyticsDashboard />
            case 'reports': return <ReportsEngine userRole="super-admin" />
            case 'portalAccess': return <SuperAdminPortalAccess />
            default: return <SuperAdminDashboard onNavigate={setActiveSection} />
        }
    }

    return (
        <DashboardLayout activeSection={activeSection} onNavigate={setActiveSection}>
            {renderSection()}
        </DashboardLayout>
    )
}
