import { useState, useMemo } from 'react'
import { mockDb } from '../../data/mockData'
import { useAuth } from '../../context/AuthContext'
import type { UserRole, LeaveRequest, FacultyWorkload, LeaveType } from '../../types/database'
import toast from 'react-hot-toast'
import clsx from 'clsx'

interface FacultyHRSectionProps {
    userRole: UserRole
}

export default function FacultyHRSection({ userRole }: FacultyHRSectionProps) {
    const { session } = useAuth()
    const [activeTab, setActiveTab] = useState<'leave' | 'workload' | 'appraisal'>('leave')

    const leaveRequests = useMemo(() => {
        if (!session?.user?.id) return []
        return mockDb.hr.getLeaveRequests(userRole === 'faculty' ? session.user.id : undefined)
    }, [session?.user?.id, userRole])

    const workload = useMemo(() => {
        if (!session?.user?.id) return null
        return mockDb.hr.getWorkload(session.user.id)
    }, [session?.user?.id])

    const handleApplyLeave = (e: React.FormEvent) => {
        e.preventDefault()
        toast.promise(
            new Promise((resolve) => setTimeout(resolve, 1000)),
            {
                loading: 'Submitting leave request...',
                success: 'Leave request submitted for approval.',
                error: 'Submission failed.'
            }
        )
    }

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="page-header mb-6">
                <h1 className="text-2xl font-bold text-slate-800">Faculty HR & Development</h1>
                <p className="text-slate-500">Manage leave requests, workload assignments, and performance appraisals</p>
            </div>

            <div className="flex gap-2 mb-6 bg-slate-100 p-1 rounded-xl w-fit">
                <button
                    onClick={() => setActiveTab('leave')}
                    className={clsx("px-4 py-2 rounded-lg text-sm font-semibold transition-all", activeTab === 'leave' ? "bg-white text-msajce-dark shadow-sm" : "text-slate-500 hover:text-slate-700")}
                >
                    Leave Management
                </button>
                <button
                    onClick={() => setActiveTab('workload')}
                    className={clsx("px-4 py-2 rounded-lg text-sm font-semibold transition-all", activeTab === 'workload' ? "bg-white text-msajce-dark shadow-sm" : "text-slate-500 hover:text-slate-700")}
                >
                    Workload Analysis
                </button>
                <button
                    onClick={() => setActiveTab('appraisal')}
                    className={clsx("px-4 py-2 rounded-lg text-sm font-semibold transition-all", activeTab === 'appraisal' ? "bg-white text-msajce-dark shadow-sm" : "text-slate-500 hover:text-slate-700")}
                >
                    Appraisal
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {activeTab === 'leave' && (
                    <>
                        <div className="lg:col-span-1">
                            <div className="erp-card p-6">
                                <h3 className="text-sm font-bold text-slate-800 mb-4">Apply for Leave</h3>
                                <form onSubmit={handleApplyLeave} className="space-y-4">
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 text-left">Type</label>
                                        <select className="erp-input w-full text-sm">
                                            <option>Casual Leave</option>
                                            <option>Sick Leave</option>
                                            <option>Earned Leave</option>
                                            <option>On Duty (Academic)</option>
                                        </select>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 text-left">From</label>
                                            <input type="date" className="erp-input w-full text-sm" />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 text-left">To</label>
                                            <input type="date" className="erp-input w-full text-sm" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 text-left">Reason</label>
                                        <textarea className="erp-input w-full text-sm h-20" placeholder="State your reason..."></textarea>
                                    </div>
                                    <button type="submit" className="erp-btn-primary w-full py-2.5">Submit Application</button>
                                </form>
                            </div>
                        </div>
                        <div className="lg:col-span-2 space-y-4">
                            <div className="erp-card overflow-hidden">
                                <div className="section-card-header p-4 border-b border-slate-100 bg-slate-50/50">
                                    <h3 className="text-sm font-bold text-slate-700">Leave History / Requests</h3>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-bold border-b border-slate-100">
                                            <tr>
                                                <th className="px-6 py-3">Type</th>
                                                <th className="px-6 py-3">Duration</th>
                                                <th className="px-6 py-3">Days</th>
                                                <th className="px-6 py-3">Status</th>
                                                <th className="px-6 py-3 text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {leaveRequests.map(lv => (
                                                <tr key={lv.id} className="hover:bg-slate-50/50 transition-colors">
                                                    <td className="px-6 py-4">
                                                        <span className="text-sm font-bold text-slate-700 capitalize">{lv.leave_type}</span>
                                                    </td>
                                                    <td className="px-6 py-4 text-xs text-slate-500">{lv.from_date} to {lv.to_date}</td>
                                                    <td className="px-6 py-4 text-sm font-medium text-slate-600 font-mono">{lv.days}</td>
                                                    <td className="px-6 py-4">
                                                        <span className={clsx(
                                                            "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase",
                                                            lv.status === 'approved' ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                                                        )}>
                                                            {lv.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <button className="text-slate-400 hover:text-red-500 transition-colors">
                                                            <i className="fas fa-trash-alt"></i>
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {activeTab === 'workload' && workload && (
                    <div className="col-span-full space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="erp-card p-6 border-l-4 border-msajce-dark">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Weekly Hours</p>
                                <h3 className="text-3xl font-black text-slate-800">{workload.weekly_hours}h</h3>
                                <div className="mt-3 w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                                    <div className="bg-msajce-dark h-full" style={{ width: '75%' }}></div>
                                </div>
                            </div>
                            <div className="erp-card p-6 border-l-4 border-amber-500">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Subjects Assigned</p>
                                <h3 className="text-3xl font-black text-slate-800">{workload.subjects_assigned}</h3>
                                <div className="mt-3 flex gap-1">
                                    {[1, 2, 3].map(i => <div key={i} className="w-full h-1 bg-amber-500 rounded-full"></div>)}
                                </div>
                            </div>
                            <div className="erp-card p-6 border-l-4 border-blue-500">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Classes / Week</p>
                                <h3 className="text-3xl font-black text-slate-800">{workload.classes_per_week}</h3>
                                <p className="text-[10px] text-slate-500 mt-2">Targeted: 15-18 sessions</p>
                            </div>
                        </div>

                        <div className="erp-card p-6">
                            <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                                <i className="fas fa-tasks text-msajce-dark"></i>
                                Additional Institutional Duties
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {workload.additional_duties.map(duty => (
                                    <div key={duty} className="px-4 py-2 bg-msajce-mint/10 border border-msajce-mint/20 rounded-xl text-msajce-dark text-xs font-bold">
                                        <i className="fas fa-check-circle mr-2 opacity-50"></i>
                                        {duty}
                                    </div>
                                ))}
                                <button className="px-4 py-2 border border-dashed border-slate-300 rounded-xl text-slate-400 text-xs font-bold hover:bg-slate-50">
                                    + Propose New Responsibility
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'appraisal' && (
                    <div className="col-span-full erp-card p-12 text-center bg-slate-50 border-slate-200">
                        <i className="fas fa-star-half-alt text-4xl text-amber-500 mb-4 animate-pulse"></i>
                        <h3 className="text-xl font-bold text-slate-800">Appraisal Period Starting Soon</h3>
                        <p className="text-slate-500 max-w-md mx-auto mt-2">Academic Year 2024 Performance Appraisal window will open on May 1st. Please ensure your portfolios are updated.</p>
                        <button className="erp-btn-primary mt-6 py-2 px-8">Preview KPI Scorecard</button>
                    </div>
                )}
            </div>
        </div>
    )
}
