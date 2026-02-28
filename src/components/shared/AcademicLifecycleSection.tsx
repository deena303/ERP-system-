import { useState, useMemo } from 'react'
import { mockDb } from '../../data/mockData'
import { useAuth } from '../../context/AuthContext'
import type { UserRole, AcademicYear, SemesterConfig } from '../../types/database'
import toast from 'react-hot-toast'
import clsx from 'clsx'

export default function AcademicLifecycleSection() {
    const { session } = useAuth()
    const academicYear = useMemo(() => mockDb.lifecycle.getCurrentYear(), [])

    const handleFreezeSemester = (semester: number) => {
        toast.promise(
            new Promise((resolve) => setTimeout(resolve, 1500)),
            {
                loading: `Freezing Semester ${semester} data...`,
                success: `Semester ${semester} has been frozen. No further changes allowed.`,
                error: 'Failed to freeze semester.'
            }
        )
    }

    const handlePromoteStudents = () => {
        toast.promise(
            new Promise((resolve) => setTimeout(resolve, 2000)),
            {
                loading: 'Processing global student promotion...',
                success: 'Promotion successful. Students moved to next academic level.',
                error: 'Promotion failed.'
            }
        )
    }

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="page-header mb-6">
                <h1 className="text-2xl font-bold text-slate-800">Academic Lifecycle</h1>
                <p className="text-slate-500">Manage institutional timelines, semesters, and promotion cycles</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    {/* CURRENT ACADEMIC YEAR */}
                    <div className="erp-card p-6 bg-msajce-dark text-white relative overflow-hidden">
                        <div className="absolute -right-4 -bottom-4 opacity-10 text-9xl">
                            <i className="fas fa-calendar-alt"></i>
                        </div>
                        <div className="relative z-10">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <span className="text-[10px] font-black uppercase tracking-widest text-msajce-mint">Current Session</span>
                                    <h2 className="text-3xl font-black mt-1">AY {academicYear.year_label}</h2>
                                </div>
                                <div className="bg-msajce-mint text-msajce-dark px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider animate-pulse">
                                    Live
                                </div>
                            </div>
                            <div className="flex gap-8">
                                <div>
                                    <p className="text-[10px] uppercase font-bold text-white/40 mb-1">Duration</p>
                                    <p className="text-sm font-semibold">{academicYear.start_date} to {academicYear.end_date}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] uppercase font-bold text-white/40 mb-1">Status</p>
                                    <p className="text-sm font-semibold">Active & Audited</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* SEMESTERS CONTROL */}
                    <div className="erp-card overflow-hidden">
                        <div className="section-card-header p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                            <h3 className="text-sm font-bold text-slate-800">Semester Configuration</h3>
                            <button className="text-[10px] font-bold text-msajce-dark uppercase tracking-widest">Add Semester <i className="fas fa-plus ml-1"></i></button>
                        </div>
                        <div className="divide-y divide-slate-100">
                            {academicYear.semesters.map(sem => (
                                <div key={sem.semester_number} className="p-6 flex items-center justify-between">
                                    <div className="flex items-center gap-6">
                                        <div className={clsx(
                                            "w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-sm",
                                            sem.is_active ? "bg-msajce-mint/20 text-msajce-dark" : "bg-slate-100 text-slate-400"
                                        )}>
                                            <i className="fas fa-layer-group"></i>
                                        </div>
                                        <div>
                                            <h4 className="text-base font-bold text-slate-800">Semester {sem.semester_number}</h4>
                                            <p className="text-xs text-slate-500">{sem.start_date} - {sem.end_date}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        {sem.is_frozen && (
                                            <span className="bg-red-50 text-red-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter flex items-center gap-1">
                                                <i className="fas fa-lock"></i> Frozen
                                            </span>
                                        )}
                                        {!sem.is_frozen && sem.is_active && (
                                            <button
                                                onClick={() => handleFreezeSemester(sem.semester_number)}
                                                className="erp-btn-ghost text-red-600 border-red-200 hover:bg-red-50 text-[10px] py-1.5 px-3"
                                            >
                                                Freeze Data
                                            </button>
                                        )}
                                        <button className={clsx(
                                            "w-10 h-6 rounded-full relative transition-colors duration-300",
                                            sem.is_active ? "bg-msajce-mint" : "bg-slate-300"
                                        )}>
                                            <div className={clsx(
                                                "w-4 h-4 bg-white rounded-full absolute top-1 transition-all duration-300",
                                                sem.is_active ? "right-1" : "left-1"
                                            )}></div>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* CRITICAL ACTIONS */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="erp-card p-6 border-2 border-dashed border-slate-200 bg-slate-50">
                        <h3 className="text-sm font-bold text-slate-800 mb-2">Institutional Actions</h3>
                        <p className="text-xs text-slate-500 mb-6 leading-relaxed">High-level operations that affect the entire database. Perform with caution.</p>

                        <div className="space-y-4">
                            <button
                                onClick={handlePromoteStudents}
                                className="w-full bg-white border border-slate-200 p-4 rounded-xl text-left hover:border-msajce-dark transition-all group"
                            >
                                <div className="flex items-center gap-3 mb-1">
                                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                        <i className="fas fa-user-graduate text-xs"></i>
                                    </div>
                                    <span className="text-sm font-bold text-slate-800">Promote All Students</span>
                                </div>
                                <p className="text-[10px] text-slate-400 pl-11">Increment semester for all active students</p>
                            </button>

                            <button className="w-full bg-white border border-slate-200 p-4 rounded-xl text-left hover:border-msajce-dark transition-all group opacity-50 cursor-not-allowed">
                                <div className="flex items-center gap-3 mb-1">
                                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                                        <i className="fas fa-history text-xs"></i>
                                    </div>
                                    <span className="text-sm font-bold text-slate-800">Archive Previous Year</span>
                                </div>
                                <p className="text-[10px] text-slate-400 pl-11">Move records to historical database</p>
                            </button>
                        </div>
                    </div>

                    <div className="erp-card p-6 bg-red-50 border-red-100">
                        <h3 className="text-sm font-bold text-red-800 mb-4 flex items-center gap-2">
                            <i className="fas fa-shield-virus"></i> Safety Controls
                        </h3>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between text-xs">
                                <span className="text-red-700 font-medium font-bold">Maintenance Mode</span>
                                <div className="w-8 h-4 bg-slate-300 rounded-full"></div>
                            </div>
                            <div className="flex items-center justify-between text-xs">
                                <span className="text-red-700 font-medium font-bold">Block All Attendance</span>
                                <div className="w-8 h-4 bg-slate-300 rounded-full"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
