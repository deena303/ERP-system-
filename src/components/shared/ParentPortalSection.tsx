import { useState, useMemo } from 'react'
import { mockDb } from '../../data/mockData'
import { useAuth } from '../../context/AuthContext'
import type { UserRole, ParentConcern } from '../../types/database'
import toast from 'react-hot-toast'
import clsx from 'clsx'
import ExaminationSection from './ExaminationSection'
import FeeManagementSection from './FeeManagementSection'

export default function ParentPortalSection() {
    const { session } = useAuth()
    const [activeTab, setActiveTab] = useState<'dashboard' | 'results' | 'fees' | 'concerns'>('dashboard')

    // In a real system, we'd fetch the student linked to this parent
    // For mock, we'll assume student 'u-1' (Arun Kumar) belongs to this parent
    const studentId = 'u-1'
    const student = useMemo(() => mockDb.users.getById(studentId), [studentId])
    const attendance = useMemo(() => mockDb.attendance.getSummaryByStudent(studentId), [studentId])
    const concerns = useMemo(() => mockDb.parents.getConcerns(studentId), [studentId])

    const handleRaiseConcern = (e: React.FormEvent) => {
        e.preventDefault()
        toast.promise(
            new Promise((resolve) => setTimeout(resolve, 1000)),
            {
                loading: 'Sending concern to administration...',
                success: 'Concern logged. We will get back to you soon.',
                error: 'Submission failed.'
            }
        )
    }

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="page-header mb-6">
                <h1 className="text-2xl font-bold text-slate-800">Parent Portal</h1>
                <p className="text-slate-500">Monitoring academic progress for <span className="text-msajce-dark font-bold underline decoration-msajce-mint">{student?.name}</span></p>
            </div>

            <div className="flex gap-2 mb-6 bg-slate-100 p-1 rounded-xl w-fit flex-wrap">
                <button
                    onClick={() => setActiveTab('dashboard')}
                    className={clsx("px-4 py-2 rounded-lg text-sm font-semibold transition-all", activeTab === 'dashboard' ? "bg-white text-msajce-dark shadow-sm" : "text-slate-500 hover:text-slate-700")}
                >
                    Overview
                </button>
                <button
                    onClick={() => setActiveTab('results')}
                    className={clsx("px-4 py-2 rounded-lg text-sm font-semibold transition-all", activeTab === 'results' ? "bg-white text-msajce-dark shadow-sm" : "text-slate-500 hover:text-slate-700")}
                >
                    Academic Results
                </button>
                <button
                    onClick={() => setActiveTab('fees')}
                    className={clsx("px-4 py-2 rounded-lg text-sm font-semibold transition-all", activeTab === 'fees' ? "bg-white text-msajce-dark shadow-sm" : "text-slate-500 hover:text-slate-700")}
                >
                    Fee Status
                </button>
                <button
                    onClick={() => setActiveTab('concerns')}
                    className={clsx("px-4 py-2 rounded-lg text-sm font-semibold transition-all", activeTab === 'concerns' ? "bg-white text-msajce-dark shadow-sm" : "text-slate-500 hover:text-slate-700")}
                >
                    Raise Concern
                </button>
            </div>

            {activeTab === 'dashboard' && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="erp-card p-6 border-t-4 border-t-msajce-mint">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Attendance</p>
                            <h3 className="text-3xl font-black text-slate-800">82%</h3>
                            <p className="text-xs text-slate-500 mt-1">Average across all subjects</p>
                        </div>
                        <div className="erp-card p-6 border-t-4 border-t-amber-500">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Latest GPA</p>
                            <h3 className="text-3xl font-black text-slate-800">8.75</h3>
                            <p className="text-xs text-slate-500 mt-1">Semester 4 Final Result</p>
                        </div>
                        <div className="erp-card p-6 border-t-4 border-t-purple-500">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Fee Dues</p>
                            <h3 className="text-3xl font-black text-slate-800">₹2,500</h3>
                            <p className="text-xs text-slate-500 mt-1">Upcoming Exam Fee</p>
                        </div>
                    </div>

                    <div className="erp-card overflow-hidden">
                        <div className="section-card-header bg-slate-50 p-4 border-b border-slate-100">
                            <h3 className="text-sm font-bold text-slate-700">Attendance Breakdown</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-bold border-b border-slate-100">
                                    <tr>
                                        <th className="px-6 py-3">Subject</th>
                                        <th className="px-6 py-3">Total Classes</th>
                                        <th className="px-6 py-3">Present</th>
                                        <th className="px-6 py-3">Percentage</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {attendance.map(a => {
                                        const pct = Math.round((a.present_count / a.total_count) * 100)
                                        return (
                                            <tr key={a.subject_id}>
                                                <td className="px-6 py-4 text-sm font-semibold text-slate-700">{a.subject_name}</td>
                                                <td className="px-6 py-4 text-sm font-mono text-slate-500">{a.total_count}</td>
                                                <td className="px-6 py-4 text-sm font-mono text-slate-500">{a.present_count}</td>
                                                <td className="px-6 py-4">
                                                    <span className={clsx(
                                                        "px-2 py-0.5 rounded-full text-[10px] font-bold",
                                                        pct >= 75 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                                                    )}>
                                                        {pct}%
                                                    </span>
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'results' && <ExaminationSection userRole="student" />}
            {activeTab === 'fees' && <FeeManagementSection userRole="parent" />}

            {activeTab === 'concerns' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="erp-card p-6">
                        <h3 className="text-sm font-bold text-slate-800 mb-4">Raise a New Concern</h3>
                        <form onSubmit={handleRaiseConcern} className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Category</label>
                                <select className="erp-input w-full text-sm">
                                    <option value="academic">Academic / Marks</option>
                                    <option value="attendance">Attendance Issues</option>
                                    <option value="fees">Fee Related</option>
                                    <option value="other">General Feedback</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Message</label>
                                <textarea className="erp-input w-full text-sm h-32" placeholder="Tell us about your concern..."></textarea>
                            </div>
                            <button type="submit" className="erp-btn-primary w-full py-3">Submit Concern</button>
                        </form>
                    </div>

                    <div className="erp-card p-6">
                        <h3 className="text-sm font-bold text-slate-800 mb-4">Past Concerns</h3>
                        <div className="space-y-4">
                            {concerns.map(c => (
                                <div key={c.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="text-[10px] font-black uppercase text-msajce-dark tracking-wider">{c.category}</span>
                                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold uppercase">{c.status}</span>
                                    </div>
                                    <p className="text-sm text-slate-600 mb-2">{c.message}</p>
                                    <p className="text-[10px] text-slate-400 font-medium">Logged on {c.created_at}</p>
                                </div>
                            ))}
                            {concerns.length === 0 && (
                                <div className="text-center py-12 opacity-40">
                                    <i className="fas fa-comment-slash text-4xl mb-4"></i>
                                    <p className="text-xs font-bold">No issues logged yet</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
