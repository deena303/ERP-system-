import { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { mockDb } from '../../data/mockData';
import type { UserRole, ExternalMarksEntry, StudentResult, Grade } from '../../types/database';
import toast from 'react-hot-toast';

interface ExaminationSectionProps {
    userRole: UserRole;
}

export default function ExaminationSection({ userRole }: ExaminationSectionProps) {
    const { session } = useAuth();
    const userId = session?.user?.id ?? '';
    const userDept = session?.user?.department ?? '';

    const [selectedSubject, setSelectedSubject] = useState('');
    const [selectedSemester, setSelectedSemester] = useState(4);
    const [viewMode, setViewMode] = useState<'entry' | 'results' | 'ranklist'>('entry');

    // Subjects list based on role
    const subjects = useMemo(() => {
        if (userRole === 'faculty') return mockDb.subjects.getAll().slice(0, 3);
        if (userRole === 'hod') return mockDb.subjects.getByDept(userDept);
        return mockDb.subjects.getAll();
    }, [userRole, userDept]);

    // Data based on selection
    const marksData = useMemo(() => {
        return selectedSubject ? mockDb.examination.getExternalMarks(selectedSubject) : [];
    }, [selectedSubject]);

    const studentResults = useMemo(() => {
        return userRole === 'student' ? mockDb.examination.getResultsByStudent(userId) : [];
    }, [userRole, userId]);

    const rankList = useMemo(() => {
        return (userRole === 'hod' || userRole === 'executive-admin')
            ? mockDb.examination.getRankList(userDept || 'Computer Science', selectedSemester)
            : [];
    }, [userRole, selectedSemester, userDept]);

    // Handlers
    const handleMarkEntry = (id: string, value: string) => {
        const marks = parseInt(value);
        if (isNaN(marks) || marks < 0 || marks > 100) return;
        mockDb.examination.enterExternalMarks(id, marks, userId);
        toast.success('Marks updated');
    };

    const handleVerify = () => {
        if (!selectedSubject) return;
        mockDb.examination.verifyResults(selectedSubject, userId);
        toast.success('Results verified for department');
    };

    const handlePublish = () => {
        mockDb.examination.publishResults(selectedSemester, userId);
        toast.success(`Results published for Semester ${selectedSemester}`);
    };

    // ── STUDENT VIEW ──────────────────────────────────────────────────────────
    if (userRole === 'student') {
        const backlogs = mockDb.examination.getBacklogsByStudent(userId);
        const cgpa = 8.42; // Mock CGPA

        return (
            <div className="space-y-6">
                <div className="page-header">
                    <h1>Academic Results</h1>
                    <p>Track your performance and grade history</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="erp-card p-6 bg-gradient-to-br from-msajce-dark to-[#0b4030] text-white">
                        <p className="text-xs uppercase font-bold opacity-70">Overall CGPA</p>
                        <p className="text-4xl font-black mt-1">{cgpa}</p>
                        <div className="mt-4 flex items-center text-xs text-white/60">
                            <i className="fas fa-chart-line mr-2"></i> Rank: 12 / 65
                        </div>
                    </div>
                    <div className="erp-card p-6 border-l-4 border-amber-500">
                        <p className="text-xs uppercase font-bold text-slate-500">Active Backlogs</p>
                        <p className="text-4xl font-black text-slate-800 mt-1">{backlogs.length}</p>
                        <div className="mt-4 flex items-center text-xs text-amber-600 font-bold">
                            <i className="fas fa-exclamation-triangle mr-2"></i> {backlogs.length > 0 ? 'Action Required' : 'Standing Clear'}
                        </div>
                    </div>
                    <div className="erp-card p-6 border-l-4 border-msajce-mint">
                        <p className="text-xs uppercase font-bold text-slate-500">Credits Earned</p>
                        <p className="text-4xl font-black text-slate-800 mt-1">124</p>
                        <div className="mt-4 flex items-center text-xs text-msajce-dark font-bold">
                            <i className="fas fa-graduation-cap mr-2"></i> Completion: 75%
                        </div>
                    </div>
                </div>

                <div className="section-card">
                    <div className="section-card-header flex justify-between items-center">
                        <h3>Semester Wise Results</h3>
                        <select className="erp-input py-1 text-xs w-32" value={selectedSemester} onChange={e => setSelectedSemester(parseInt(e.target.value))}>
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                        </select>
                    </div>
                    <div className="section-card-body p-0 overflow-x-auto">
                        <table className="erp-table m-0">
                            <thead>
                                <tr>
                                    <th>Subject</th>
                                    <th className="text-center">Internal (40)</th>
                                    <th className="text-center">External (60)</th>
                                    <th className="text-center">Total (100)</th>
                                    <th className="text-center">Grade</th>
                                    <th className="text-center">Result</th>
                                </tr>
                            </thead>
                            <tbody>
                                {studentResults.length > 0 ? studentResults.map(r => (
                                    <tr key={r.id}>
                                        <td className="font-bold">{r.subject_code} - {r.subject_name}</td>
                                        <td className="text-center">{r.internal_marks}</td>
                                        <td className="text-center">{r.external_marks}</td>
                                        <td className="text-center font-black text-msajce-dark text-lg">{r.total}</td>
                                        <td className="text-center">
                                            <span className={`px-2 py-1 rounded font-bold ${r.passed ? 'bg-msajce-mint/20 text-msajce-dark' : 'bg-red-50 text-red-600'}`}>
                                                {r.grade}
                                            </span>
                                        </td>
                                        <td className="text-center">
                                            <span className={`font-bold ${r.passed ? 'text-emerald-600' : 'text-red-600'}`}>
                                                {r.passed ? 'PASS' : 'RA'}
                                            </span>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={6} className="text-center py-8 text-slate-400">No results published for this semester yet.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        );
    }

    // ── FACULTY / ADMIN VIEW ──────────────────────────────────────────────────
    return (
        <div className="space-y-6">
            <div className="page-header flex justify-between items-center">
                <div>
                    <h1>Examination Management</h1>
                    <p>Marks entry, verification, and result processing</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setViewMode('entry')}
                        className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${viewMode === 'entry' ? 'bg-msajce-dark text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200'}`}
                    >
                        Marks Entry
                    </button>
                    {(userRole === 'hod' || userRole === 'executive-admin') && (
                        <button
                            onClick={() => setViewMode('ranklist')}
                            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${viewMode === 'ranklist' ? 'bg-msajce-dark text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200'}`}
                        >
                            Rank List
                        </button>
                    )}
                </div>
            </div>

            {viewMode === 'entry' && (
                <div className="space-y-4">
                    <div className="erp-card p-6 bg-slate-50 flex flex-wrap gap-4 items-end">
                        <div className="flex-1 min-w-[200px]">
                            <label className="erp-label">Subject</label>
                            <select className="erp-input w-full" value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
                                <option value="">Select Subject</option>
                                {subjects.map(s => <option key={s.id} value={s.id}>{s.code} - {s.name}</option>)}
                            </select>
                        </div>
                        {userRole === 'hod' && selectedSubject && (
                            <button onClick={handleVerify} className="erp-btn-primary px-6 h-10">
                                Verify Results
                            </button>
                        )}
                        {userRole === 'executive-admin' && (
                            <div className="flex gap-2 h-10">
                                <select className="erp-input w-32" value={selectedSemester} onChange={e => setSelectedSemester(parseInt(e.target.value))}>
                                    {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s}>Sem {s}</option>)}
                                </select>
                                <button onClick={handlePublish} className="bg-emerald-600 text-white px-6 rounded-xl font-bold text-xs hover:bg-emerald-700 transition-colors">
                                    Publish Results
                                </button>
                            </div>
                        )}
                    </div>

                    {selectedSubject && (
                        <div className="section-card animate-fade-in">
                            <div className="section-card-header">
                                <h3>External Marks Entry (100 Marks System)</h3>
                            </div>
                            <div className="section-card-body p-0 overflow-x-auto">
                                <table className="erp-table m-0">
                                    <thead>
                                        <tr>
                                            <th>Student Details</th>
                                            <th className="text-center">Reg Number</th>
                                            <th className="text-center w-48">External Marks (Max 100)</th>
                                            <th className="text-center">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {marksData.length > 0 ? marksData.map(m => (
                                            <tr key={m.id}>
                                                <td className="font-bold text-slate-800">{m.student_name}</td>
                                                <td className="text-center font-mono text-xs">{m.reg_no}</td>
                                                <td className="text-center">
                                                    <input
                                                        type="number"
                                                        className="erp-input text-center font-black w-24 h-8"
                                                        defaultValue={m.external_marks}
                                                        onBlur={(e) => handleMarkEntry(m.id, e.target.value)}
                                                        disabled={userRole !== 'faculty' || m.verified}
                                                    />
                                                </td>
                                                <td className="text-center text-xs">
                                                    {m.verified ? (
                                                        <span className="text-emerald-600 font-bold"><i className="fas fa-check-circle mr-1"></i> Verified</span>
                                                    ) : (
                                                        <span className="text-amber-600 font-bold"><i className="fas fa-clock mr-1"></i> Pending</span>
                                                    )}
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan={4} className="text-center py-8 text-slate-400">No student assessment data available.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {viewMode === 'ranklist' && (
                <div className="section-card animate-fade-in">
                    <div className="section-card-header flex justify-between items-center">
                        <h3>Department Rank List - {userDept || 'Computer Science'}</h3>
                        <div className="flex gap-2">
                            <select className="erp-input py-1 text-xs w-32" value={selectedSemester} onChange={e => setSelectedSemester(parseInt(e.target.value))}>
                                {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="section-card-body p-0 overflow-x-auto">
                        <table className="erp-table m-0">
                            <thead>
                                <tr>
                                    <th className="text-center w-20">Rank</th>
                                    <th>Student Name</th>
                                    <th>Reg Number</th>
                                    <th className="text-center">Total Marks</th>
                                    <th className="text-center">Average %</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rankList.length > 0 ? (rankList as any[]).map((r, i) => (
                                    <tr key={r.reg_no} className={i < 3 ? 'bg-msajce-mint/5' : ''}>
                                        <td className="text-center font-black">
                                            {i === 0 && <i className="fas fa-medal text-amber-500 mr-2"></i>}
                                            {i === 1 && <i className="fas fa-medal text-slate-400 mr-2"></i>}
                                            {i === 2 && <i className="fas fa-medal text-amber-700 mr-2"></i>}
                                            {i + 1}
                                        </td>
                                        <td className="font-bold">{r.name}</td>
                                        <td className="font-mono text-xs">{r.reg_no}</td>
                                        <td className="text-center font-black text-msajce-dark">{r.total}</td>
                                        <td className="text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                                                    <div className="h-full bg-msajce-dark" style={{ width: `${r.average}%` }}></div>
                                                </div>
                                                <span className="text-xs font-bold">{r.average}%</span>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={5} className="text-center py-8 text-slate-400">No result data available for this semester.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
