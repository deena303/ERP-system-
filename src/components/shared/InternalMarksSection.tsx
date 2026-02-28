import { useState, useMemo, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { mockDb } from '../../data/mockData'
import type { UserRole, InternalMarksEntry, InternalMarksStatus } from '../../types/database'
import { canEditMarks, canLockMarks } from '../../types/database'
import toast from 'react-hot-toast'

// ─── STATUS BADGE ────────────────────────────────────────────────────────────
const STATUS_CONFIG: Record<InternalMarksStatus, { label: string; color: string; icon: string }> = {
    draft: { label: 'Draft', color: 'bg-slate-100 text-slate-600 border-slate-200', icon: 'fa-pen' },
    locked: { label: 'Locked by Faculty', color: 'bg-amber-50 text-amber-700 border-amber-200', icon: 'fa-lock' },
    approved_hod: { label: 'Approved by HOD', color: 'bg-blue-50 text-blue-700 border-blue-200', icon: 'fa-check-circle' },
    final_approved: { label: 'Final Approved', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: 'fa-check-double' },
    frozen: { label: 'Frozen', color: 'bg-purple-50 text-purple-700 border-purple-200', icon: 'fa-snowflake' },
}

function StatusBadge({ status }: { status: InternalMarksStatus }) {
    const cfg = STATUS_CONFIG[status]
    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase border tracking-widest ${cfg.color}`}>
            <i className={`fas ${cfg.icon} text-[8px]`} />
            {cfg.label}
        </span>
    )
}

interface InternalMarksSectionProps {
    userRole: UserRole
}

export default function InternalMarksSection({ userRole }: InternalMarksSectionProps) {
    const { session } = useAuth()
    const userId = session?.user?.id ?? ''

    // Filters
    const [department, setDepartment] = useState(session?.user?.department || 'Computer Science')
    const [year, setYear] = useState(1)
    const [section, setSection] = useState('A')
    const [subjectId, setSubjectId] = useState('')
    const [examType, setExamType] = useState<'IAT1' | 'IAT2'>('IAT1')

    // Data
    const [marks, setMarks] = useState<InternalMarksEntry[]>([])
    const [isSaving, setIsSaving] = useState(false)
    const [isFetching, setIsFetching] = useState(false)

    // Meta Data
    const subjects = useMemo(() => mockDb.subjects.getByDept(department), [department])
    const departments = ['Computer Science', 'Information Technology', 'Mechanical Engineering', 'Electronics Engineering']

    // Fetch marks when filters change
    useEffect(() => {
        if (subjectId && department && year && section) {
            setIsFetching(true)
            setTimeout(() => {
                const data = mockDb.internalMarks.getByFilters(department, year, section, subjectId, examType)
                setMarks(data)
                setIsFetching(false)
            }, 600)
        } else {
            setMarks([])
        }
    }, [department, year, section, subjectId, examType])

    const handleMarkChange = (entryIdx: number, field: string, value: any, arrayIdx?: number) => {
        const newMarks = [...marks]
        const entry = { ...newMarks[entryIdx] }

        if (arrayIdx !== undefined) {
            const arr = [...(entry as any)[field]]
            arr[arrayIdx] = Number(value)
                ; (entry as any)[field] = arr
        } else {
            ; (entry as any)[field] = Number(value)
        }

        newMarks[entryIdx] = entry
        setMarks(newMarks)
    }

    const handleSaveAll = () => {
        setIsSaving(true)
        setTimeout(() => {
            try {
                mockDb.internalMarks.saveBatch(marks, userId)
                toast.success('All marks saved successfully!')
            } catch (err: any) {
                toast.error(err.message || 'Failed to save marks')
            } finally {
                setIsSaving(false)
            }
        }, 1000)
    }

    const handleLockAll = () => {
        if (!window.confirm('Lock all marks? You won\'t be able to edit them further.')) return
        mockDb.internalMarks.lockBatch(department, year, section, subjectId, examType, userId)
        toast.success('Marks locked for submission!')
        // Refresh
        const data = mockDb.internalMarks.getByFilters(department, year, section, subjectId, examType)
        setMarks(data)
    }

    // Calculations for preview
    const analytics = useMemo(() => {
        if (marks.length === 0) return null
        const sum = marks.reduce((a, b) => a + (b.final_internal || 0), 0)
        const avg = (sum / marks.length).toFixed(1)
        const passCount = marks.filter(m => (m.final_internal || 0) >= 50).length
        const passPct = ((passCount / marks.length) * 100).toFixed(0)
        return { avg, passPct, count: marks.length }
    }, [marks])

    return (
        <div className="space-y-6">
            <div className="page-header">
                <h1>Internal Marks Entry</h1>
                <p>Dynamically manage {examType} marks for your class</p>
            </div>

            {/* Filter Bar */}
            <div className="erp-card p-6 bg-slate-50 border-slate-200">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div>
                        <label className="erp-label">Department</label>
                        <select
                            className="erp-input w-full"
                            disabled={userRole === 'faculty'} // Faculty usually fixed to dept
                            value={department}
                            onChange={e => setDepartment(e.target.value)}
                        >
                            {departments.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="erp-label">Year</label>
                        <select className="erp-input w-full" value={year} onChange={e => setYear(Number(e.target.value))}>
                            {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="erp-label">Section</label>
                        <select className="erp-input w-full" value={section} onChange={e => setSection(e.target.value)}>
                            {['A', 'B', 'C'].map(s => <option key={s} value={s}>Section {s}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="erp-label">Subject</label>
                        <select className="erp-input w-full" value={subjectId} onChange={e => setSubjectId(e.target.value)}>
                            <option value="">-- Select Subject --</option>
                            {subjects.map(s => <option key={s.id} value={s.id}>{s.code} - {s.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="erp-label">Exam Type</label>
                        <div className="flex bg-slate-200 p-1 rounded-lg">
                            <button
                                onClick={() => setExamType('IAT1')}
                                className={`flex-1 py-1.5 text-xs font-black rounded-md transition-all ${examType === 'IAT1' ? 'bg-white text-msajce-dark shadow-sm' : 'text-slate-500'}`}
                            >
                                IAT 1
                            </button>
                            <button
                                onClick={() => setExamType('IAT2')}
                                className={`flex-1 py-1.5 text-xs font-black rounded-md transition-all ${examType === 'IAT2' ? 'bg-white text-msajce-dark shadow-sm' : 'text-slate-500'}`}
                            >
                                IAT 2
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {isFetching ? (
                <div className="erp-card p-20 text-center">
                    <i className="fas fa-circle-notch fa-spin text-4xl text-msajce-mint mb-4"></i>
                    <p className="font-bold text-slate-500">Fetching students and marks...</p>
                </div>
            ) : marks.length > 0 ? (
                <>
                    {/* Action Bar */}
                    <div className="flex justify-between items-center">
                        <div className="flex gap-4">
                            {analytics && (
                                <div className="flex gap-2">
                                    <div className="badge-mint py-1.5 px-4">Avg: {analytics.avg}</div>
                                    <div className="badge-blue py-1.5 px-4">Pass: {analytics.passPct}%</div>
                                </div>
                            )}
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={handleLockAll}
                                className="erp-btn-ghost text-amber-600 border-amber-200 hover:bg-amber-50"
                                disabled={marks.every(m => m.status !== 'draft')}
                            >
                                <i className="fas fa-lock mr-2"></i> Lock Batch
                            </button>
                            <button
                                onClick={handleSaveAll}
                                className="erp-btn-primary px-8"
                                disabled={isSaving}
                            >
                                {isSaving ? <><i className="fas fa-circle-notch fa-spin mr-2"></i> Saving...</> : <><i className="fas fa-save mr-2"></i> Save All Marks</>}
                            </button>
                        </div>
                    </div>

                    {/* Table Container with Horizontal Scroll */}
                    <div className="section-card">
                        <div className="section-card-body p-0 overflow-x-auto">
                            <table className="erp-table m-0" style={{ minWidth: '1200px' }}>
                                <thead>
                                    <tr>
                                        <th className="sticky left-0 bg-white z-20 shadow-[2px_0_5px_rgba(0,0,0,0.05)]" style={{ width: '180px' }}>Student Info</th>
                                        <th colSpan={4} className="text-center bg-slate-50 border-b border-slate-200">Part A (2ea)</th>
                                        <th colSpan={4} className="text-center bg-blue-50/50 border-b border-blue-100">Part B (13ea)</th>
                                        <th className="text-center bg-emerald-50 text-emerald-800">Scaled (/60)</th>
                                        <th colSpan={4} className="text-center bg-amber-50/50 border-b border-amber-100">Activities (10ea)</th>
                                        <th className="text-center bg-amber-50 text-amber-800">Act (/40)</th>
                                        <th className="text-center font-black">Total (/100)</th>
                                        <th className="text-center">Status</th>
                                    </tr>
                                    <tr>
                                        <th className="sticky left-0 bg-white z-20 shadow-[2px_0_5px_rgba(0,0,0,0.05)] text-[10px] font-black uppercase text-slate-400">Name / Reg No</th>
                                        {['Q1', 'Q2', 'Q3', 'Q4'].map(q => <th key={q} className="text-center bg-slate-50 text-[10px]">{q}</th>)}
                                        {['Q5', 'Q6', 'Q7', 'Q8'].map(q => <th key={q} className="text-center bg-blue-50/50 text-[10px]">{q}</th>)}
                                        <th className="bg-emerald-50"></th>
                                        {['Asgn', 'Sem', 'Model', 'Attd'].map(a => <th key={a} className="text-center bg-amber-50/50 text-[10px]">{a}</th>)}
                                        <th className="bg-amber-50"></th>
                                        <th className="bg-slate-50"></th>
                                        <th className="bg-slate-50"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {marks.map((m, idx) => {
                                        const isLocked = m.status !== 'draft' && userRole === 'faculty'

                                        // Dynamic Calc for UI Preview
                                        const partASum = m.part_a.reduce((a, b) => a + b, 0)
                                        const partBSum = m.part_b.reduce((a, b) => a + b, 0)
                                        const writtenRaw = partASum + partBSum
                                        const writtenScaled = Math.min(Math.round((writtenRaw / 60) * 60 * 10) / 10, 60)
                                        const actSum = m.assignment + m.seminar + m.model_exam + m.attendance_weightage
                                        const total = Math.min(Math.round((writtenScaled + actSum) * 10) / 10, 100)

                                        return (
                                            <tr key={m.id} className="hover:bg-slate-50 transition-colors group">
                                                <td className="sticky left-0 bg-white group-hover:bg-slate-50 z-10 shadow-[2px_0_5px_rgba(0,0,0,0.05)] border-r border-slate-100">
                                                    <div className="truncate max-w-[170px]">
                                                        <p className="font-black text-msajce-dark text-sm">{m.student_name}</p>
                                                        <p className="text-[10px] font-mono text-slate-400">{m.reg_no}</p>
                                                    </div>
                                                </td>
                                                {/* Part A */}
                                                {m.part_a.map((q, qIdx) => (
                                                    <td key={`a-${qIdx}`} className="p-1 px-2">
                                                        <input
                                                            type="number"
                                                            value={q || 0}
                                                            disabled={isLocked}
                                                            onChange={(e) => handleMarkChange(idx, 'part_a', e.target.value, qIdx)}
                                                            className="w-full h-9 text-center rounded-lg border-slate-200 font-bold focus:ring-msajce-mint"
                                                            min={0} max={2}
                                                        />
                                                    </td>
                                                ))}
                                                {/* Part B */}
                                                {m.part_b.map((q, qIdx) => (
                                                    <td key={`b-${qIdx}`} className="p-1 px-2 border-l border-blue-50">
                                                        <input
                                                            type="number"
                                                            value={q || 0}
                                                            disabled={isLocked}
                                                            onChange={(e) => handleMarkChange(idx, 'part_b', e.target.value, qIdx)}
                                                            className="w-full h-9 text-center rounded-lg border-blue-100 bg-blue-50/30 font-bold focus:ring-blue-400"
                                                            min={0} max={13}
                                                        />
                                                    </td>
                                                ))}
                                                {/* Scaled */}
                                                <td className="text-center font-black text-emerald-700 bg-emerald-50/30 text-sm">
                                                    {writtenScaled}
                                                </td>
                                                {/* Activities */}
                                                {(['assignment', 'seminar', 'model_exam', 'attendance_weightage'] as const).map(field => (
                                                    <td key={field} className="p-1 px-2 border-l border-amber-50">
                                                        <input
                                                            type="number"
                                                            value={(m as any)[field] || 0}
                                                            disabled={isLocked}
                                                            onChange={(e) => handleMarkChange(idx, field, e.target.value)}
                                                            className="w-full h-9 text-center rounded-lg border-amber-100 bg-amber-50/30 font-bold focus:ring-amber-400"
                                                            min={0} max={10}
                                                        />
                                                    </td>
                                                ))}
                                                {/* Act Total */}
                                                <td className="text-center font-black text-amber-700 bg-amber-50/30 text-sm">
                                                    {actSum}
                                                </td>
                                                {/* Final Total */}
                                                <td className="text-center">
                                                    <span className={`text-lg font-black ${total >= 50 ? 'text-msajce-dark' : 'text-red-600 underline'}`}>
                                                        {total}
                                                    </span>
                                                </td>
                                                {/* Status */}
                                                <td className="text-center">
                                                    <StatusBadge status={m.status} />
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            ) : (
                <div className="erp-card p-20 text-center border-dashed border-2">
                    <i className="fas fa-search text-5xl text-slate-200 mb-4 block"></i>
                    <h3 className="text-lg font-bold text-slate-800">No Students Found</h3>
                    <p className="text-slate-500 max-w-sm mx-auto mt-2">
                        Please select a subject and verify that HOD has uploaded the students for this department, year, and section.
                    </p>
                </div>
            )}
        </div>
    )
}
