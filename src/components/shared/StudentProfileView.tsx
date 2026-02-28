import { mockDb } from '../../data/mockData'

interface StudentProfileViewProps {
    student: any
    onBack: () => void
}

export default function StudentProfileView({ student, onBack }: StudentProfileViewProps) {
    const subjectAttendance = mockDb.attendance.getSubjectWiseAttendance(student.id)
    const overallPct = mockDb.attendance.getStudentPercentage(student.id)
    const pctNum = parseFloat(overallPct)

    const statusLabel = pctNum >= 85 ? 'Good' : pctNum >= 75 ? 'Average' : 'Poor'
    const statusColor = pctNum >= 85 ? 'bg-msajce-mint text-white' : pctNum >= 75 ? 'bg-orange-500 text-white' : 'bg-red-600 text-white'

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="page-header flex justify-between items-center">
                <div>
                    <h1>Student Profile</h1>
                    <p>Detailed Academic & Contact Information</p>
                </div>
                <button onClick={onBack} className="erp-btn-ghost py-2">
                    <i className="fas fa-arrow-left mr-2"></i> Back to List
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Avatar & Basic Info */}
                <div className="erp-card p-6 flex flex-col items-center text-center h-fit">
                    <div className="w-32 h-32 rounded-3xl bg-msajce-mint/20 border-2 border-msajce-mint flex items-center justify-center mb-4">
                        <span className="text-6xl font-black text-msajce-dark">{student.name?.[0]}</span>
                    </div>
                    <h2 className="text-2xl font-black text-slate-800">{student.name}</h2>
                    <p className="text-slate-500 font-bold mb-4">{student.reg_no}</p>

                    <div className="w-full space-y-3 pt-4 border-t border-slate-100">
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-400 font-bold uppercase tracking-wider">Department</span>
                            <span className="text-slate-700 font-bold">{student.department}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-400 font-bold uppercase tracking-wider">Year</span>
                            <span className="text-slate-700 font-bold">Year {student.year}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-400 font-bold uppercase tracking-wider">Section</span>
                            <span className="text-slate-700 font-bold">{student.section || 'A'}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-400 font-bold uppercase tracking-wider">Email</span>
                            <span className="text-slate-700 font-bold truncate max-w-[150px]">{student.email}</span>
                        </div>
                    </div>
                </div>

                {/* Right Column: Contact & Performance */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="erp-card p-6">
                            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Contact Information</h3>
                            <div className="space-y-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                                        <i className="fas fa-mobile-alt"></i>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-400 font-bold uppercase">Student Mobile</p>
                                        <p className="font-bold text-slate-800">{student.mobile || '9876543210'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
                                        <i className="fas fa-phone-alt"></i>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-400 font-bold uppercase">Parent Contact</p>
                                        <p className="font-bold text-slate-800">{student.parent_mobile || '9876543211'}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="erp-card p-6 text-center">
                            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Academic Status</h3>
                            <div className="relative inline-flex items-center justify-center mb-3">
                                <svg className="w-24 h-24 transform -rotate-90">
                                    <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100" />
                                    <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent"
                                        className={pctNum >= 85 ? 'text-msajce-mint' : pctNum >= 75 ? 'text-orange-400' : 'text-red-500'}
                                        strokeDasharray={2 * Math.PI * 40}
                                        strokeDashoffset={2 * Math.PI * 40 * (1 - pctNum / 100)}
                                    />
                                </svg>
                                <span className="absolute text-xl font-black text-slate-800">{overallPct}%</span>
                            </div>
                            <p className="text-xs text-slate-400 font-bold uppercase mb-2">Overall Attendance</p>
                            <span className={`inline-block px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest ${statusColor}`}>
                                {statusLabel}
                            </span>
                        </div>
                    </div>

                    <div className="erp-card overflow-hidden">
                        <div className="bg-slate-50 border-b border-slate-100 px-6 py-4">
                            <h3 className="font-black text-slate-800 uppercase tracking-widest text-xs">Subject Wise Attendance Breakdown</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="erp-table m-0 border-none">
                                <thead>
                                    <tr className="bg-white">
                                        <th className="text-[10px] uppercase font-black text-slate-400">Code</th>
                                        <th className="text-[10px] uppercase font-black text-slate-400">Subject Name</th>
                                        <th className="text-[10px] uppercase font-black text-slate-400 text-center">Total</th>
                                        <th className="text-[10px] uppercase font-black text-slate-400 text-center">P</th>
                                        <th className="text-[10px] uppercase font-black text-slate-400 text-center">A</th>
                                        <th className="text-[10px] uppercase font-black text-slate-400 text-right">Percentage</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {subjectAttendance.map(s => {
                                        const sp = (((s.present_count + s.od_count) / s.total_count) * 100).toFixed(1)
                                        const sn = parseFloat(sp)
                                        const color = sn >= 85 ? 'text-msajce-dark' : sn >= 75 ? 'text-orange-600' : 'text-red-600'
                                        return (
                                            <tr key={s.subject_code} className="hover:bg-slate-50 transition-colors">
                                                <td className="font-mono text-xs text-slate-500">{s.subject_code}</td>
                                                <td className="font-bold text-slate-700">{s.subject_name}</td>
                                                <td className="text-center font-bold text-slate-400">{s.total_count}</td>
                                                <td className="text-center font-black text-msajce-dark">{s.present_count + s.od_count}</td>
                                                <td className="text-center font-black text-red-500">{s.absent_count}</td>
                                                <td className={`text-right font-black ${color}`}>{sp}%</td>
                                            </tr>
                                        )
                                    })}
                                    {subjectAttendance.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="text-center py-8 text-slate-400 font-semibold italic">No subject data mapped for this student.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
