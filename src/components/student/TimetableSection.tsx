import React from 'react';
import { mockDb } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';

export default function TimetableSection() {
    const { session } = useAuth();
    const timetable = mockDb.timetable.get(session?.user.department || 'Computer Science', session?.user.year || 3);

    const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const PERIODS = ['Session 1', 'Session 2', 'Session 3', 'Lunch', 'Session 4', 'Session 5', 'Session 6'];

    return (
        <div className="space-y-6">
            <div className="section-card">
                <div className="section-card-header">
                    <h3 className="flex items-center gap-2">
                        <i className="fas fa-calendar-alt text-[#0E5C43]"></i>
                        Weekly Class Schedule
                    </h3>
                    <span className="badge-info">Semester IV</span>
                </div>
                <div className="section-card-body overflow-x-auto">
                    <table className="erp-table">
                        <thead>
                            <tr>
                                <th className="w-32">Day / Period</th>
                                {PERIODS.map(p => <th key={p} className="text-center">{p}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {DAYS.map(day => {
                                const row = timetable.find(t => t.day === day);
                                return (
                                    <tr key={day}>
                                        <td className="font-bold bg-slate-50">{day}</td>
                                        {row ? row.periods.map((p, idx) => (
                                            <React.Fragment key={idx}>
                                                <td className="text-center">
                                                    <span className="font-semibold text-msajce-dark">{p.subject_code}</span>
                                                </td>
                                                {idx === 2 && <td className="bg-slate-50 text-slate-400 font-bold italic text-center">Break</td>}
                                            </React.Fragment>
                                        )) : (
                                            <td colSpan={8} className="text-center text-slate-400 italic">No schedule defined</td>
                                        )}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="section-card">
                <div className="section-card-header">
                    <h3>Academic Calendar (Highlights)</h3>
                </div>
                <div className="section-card-body">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div className="p-4 rounded-xl bg-msajce-mint/30 border border-msajce-mint">
                            <p className="text-xs font-bold text-[#0E5C43] uppercase">April 15, 2025</p>
                            <p className="font-bold text-slate-800">Semester Theory Exams Begin</p>
                        </div>
                        <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
                            <p className="text-xs font-bold text-amber-600 uppercase">March 25, 2025</p>
                            <p className="font-bold text-slate-800">Internal Assessment III</p>
                        </div>
                        <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
                            <p className="text-xs font-bold text-blue-600 uppercase">May 10, 2025</p>
                            <p className="font-bold text-slate-800">Summer Vacation Starts</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
