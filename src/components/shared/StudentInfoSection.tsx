import { useState } from 'react'
import { mockDb } from '../../data/mockData'
import type { User } from '../../types/database'

interface StudentInfoSectionProps {
    onSelectStudent: (student: any) => void
}

export default function StudentInfoSection({ onSelectStudent }: StudentInfoSectionProps) {
    const [filter, setFilter] = useState({
        dept: '',
        year: '',
        section: '',
        search: ''
    })

    const students = mockDb.users.getStudents().filter(s => {
        const matchesDept = !filter.dept || s.department === filter.dept
        const matchesYear = !filter.year || String(s.year) === filter.year
        const matchesSection = !filter.section || s.section === filter.section
        const matchesSearch = !filter.search ||
            s.name.toLowerCase().includes(filter.search.toLowerCase()) ||
            (s.reg_no && s.reg_no.toLowerCase().includes(filter.search.toLowerCase()))

        return matchesDept && matchesYear && matchesSection && matchesSearch
    })

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="page-header">
                <h1>Student Directory</h1>
                <p>Comprehensive Institutional Student Records</p>
            </div>

            {/* Filters */}
            <div className="erp-card p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="md:col-span-1">
                        <label className="erp-label !text-[10px]">Search Student</label>
                        <div className="relative">
                            <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></i>
                            <input
                                type="text"
                                className="erp-input w-full pl-10"
                                placeholder="Name or Reg No..."
                                value={filter.search}
                                onChange={e => setFilter(p => ({ ...p, search: e.target.value }))}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="erp-label !text-[10px]">Department</label>
                        <select
                            className="erp-input w-full"
                            value={filter.dept}
                            onChange={e => setFilter(p => ({ ...p, dept: e.target.value }))}
                        >
                            <option value="">All Departments</option>
                            <option>Computer Science</option>
                            <option>Electronics</option>
                            <option>Mechanical</option>
                        </select>
                    </div>
                    <div>
                        <label className="erp-label !text-[10px]">Academic Year</label>
                        <select
                            className="erp-input w-full"
                            value={filter.year}
                            onChange={e => setFilter(p => ({ ...p, year: e.target.value }))}
                        >
                            <option value="">All Years</option>
                            {['1', '2', '3', '4'].map(y => <option key={y} value={y}>Year {y}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="erp-label !text-[10px]">Section</label>
                        <select
                            className="erp-input w-full"
                            value={filter.section}
                            onChange={e => setFilter(p => ({ ...p, section: e.target.value }))}
                        >
                            <option value="">All Sections</option>
                            <option value="A">Section A</option>
                            <option value="B">Section B</option>
                            <option value="C">Section C</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Student Table */}
            <div className="section-card">
                <div className="section-card-header flex justify-between items-center">
                    <h3>Active Students ({students.length})</h3>
                    <div className="flex gap-2">
                        <button className="erp-btn-ghost py-1 px-3 text-[10px]"><i className="fas fa-file-export mr-1"></i> Export PDF</button>
                    </div>
                </div>
                <div className="section-card-body p-0 overflow-x-auto">
                    <table className="erp-table m-0">
                        <thead>
                            <tr>
                                <th>Register No</th>
                                <th>Student Name</th>
                                <th>Department</th>
                                <th>Year/Sec</th>
                                <th className="text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {students.map(s => (
                                <tr key={s.id} className="hover:bg-slate-50 transition-colors group">
                                    <td className="font-mono text-sm text-slate-500">{s.reg_no || 'N/A'}</td>
                                    <td>
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-msajce-mint/10 flex items-center justify-center text-[10px] font-bold text-msajce-dark">
                                                {s.name[0]}
                                            </div>
                                            <span className="font-bold text-slate-800">{s.name}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <span className="text-sm font-semibold text-slate-600">{s.department}</span>
                                    </td>
                                    <td>
                                        <span className="px-2 py-0.5 bg-slate-100 rounded text-[10px] font-bold text-slate-600 uppercase">
                                            Year {s.year} {s.section || 'A'}
                                        </span>
                                    </td>
                                    <td className="text-center">
                                        <button
                                            onClick={() => onSelectStudent(s)}
                                            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold bg-msajce-mint/20 text-msajce-dark hover:bg-msajce-mint hover:text-white transition-all shadow-sm"
                                        >
                                            <i className="fas fa-address-card"></i> View Profile
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {students.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="py-20 text-center">
                                        <div className="flex flex-col items-center opacity-30">
                                            <i className="fas fa-users-slash text-5xl mb-4"></i>
                                            <p className="font-bold">No students found matching filters</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
