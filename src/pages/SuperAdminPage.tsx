import { useState } from 'react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { mockDb } from '../data/mockData'
import { useAuth } from '../context/AuthContext'
import type { UserRole } from '../types/database'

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

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {[
                    { label: 'Manage Roles', icon: 'fa-user-cog', section: 'manageRoles', color: 'bg-blue-50 text-blue-700' },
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

// ── Manage Roles ─────────────────────────────────────────────────────────────
function SuperAdminManageRoles() {
    const { session } = useAuth()
    const users = mockDb.users.getAll()
    const [filter, setFilter] = useState<UserRole | 'all'>('all')

    const filteredUsers = filter === 'all' ? users : users.filter(u => u.role === filter)

    const handleRoleChange = (userId: string, newRole: UserRole) => {
        // Find user by ID internally in a real DB
        if (!window.confirm(`Are you sure you want to change user ${userId} to ${newRole}?`)) return

        mockDb.audit.log(
            'role_change',
            session?.user?.id ?? 'sa-1',
            `Changed role of user ${userId} to ${newRole}`
        )
        alert('Role updated & audited successfully. (Mock runtime only)')
    }

    return (
        <div>
            <div className="page-header"><h1>Role Management</h1><p>Assign and revoke systemic access privileges</p></div>

            <div className="erp-card p-4 mb-4 bg-slate-50 flex gap-4">
                <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Filter Role</label>
                    <select
                        className="erp-input mt-1 w-48"
                        value={filter}
                        onChange={e => setFilter(e.target.value as UserRole | 'all')}
                    >
                        <option value="all">All Roles</option>
                        <option value="student">Student</option>
                        <option value="faculty">Faculty</option>
                        <option value="hod">HOD</option>
                        <option value="junior-admin">Junior Admin</option>
                        <option value="executive-admin">Executive Admin</option>
                        <option value="super-admin">Super Admin</option>
                    </select>
                </div>
            </div>

            <div className="section-card">
                <div className="section-card-header"><h3>Active Users ({filteredUsers.length})</h3></div>
                <div className="section-card-body overflow-x-auto p-0">
                    <table className="erp-table m-0">
                        <thead><tr><th>User ID / Reg No</th><th>Name</th><th>Department</th><th>Current Role</th><th>Manage</th></tr></thead>
                        <tbody>
                            {filteredUsers.map(u => (
                                <tr key={u.id} className="hover:bg-slate-50">
                                    <td className="font-mono text-sm text-slate-500">{u.reg_no || u.id}</td>
                                    <td className="font-bold text-slate-800">{u.name}</td>
                                    <td className="text-sm font-medium">{u.department || '—'}</td>
                                    <td>
                                        <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full uppercase tracking-wider">{u.role}</span>
                                    </td>
                                    <td>
                                        <select
                                            className="erp-input text-xs py-1 px-2 h-auto"
                                            value={u.role}
                                            onChange={e => handleRoleChange(u.id, e.target.value as UserRole)}
                                        >
                                            <option value="student">Student</option>
                                            <option value="faculty">Faculty</option>
                                            <option value="hod">HOD</option>
                                            <option value="junior-admin">Jr. Admin</option>
                                            <option value="executive-admin">Exec. Admin</option>
                                            <option value="super-admin">Super Admin</option>
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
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
            case 'manageRoles': return <SuperAdminManageRoles />
            case 'modifyAttendance': return <SuperAdminModifyAttendance />
            case 'auditLogs': return <SuperAdminAuditLogs />
            case 'systemSettings': return <SuperAdminSystemSettings />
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
