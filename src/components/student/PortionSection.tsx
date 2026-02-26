import { } from 'react'
import { mockDb } from '../../data/mockData';

export default function PortionSection() {
    const portions = mockDb.portion.getAll();

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6">
                {portions.map(p => (
                    <div key={p.id} className="erp-card overflow-hidden">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h3 className="text-lg font-bold text-msajce-dark">{p.subject_id}</h3>
                                    <p className="text-sm text-slate-500">Updated on {p.updated_at}</p>
                                </div>
                                <div className="text-right">
                                    <span className="text-2xl font-black text-[#0E5C43]">{p.percentage}%</span>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Completed</p>
                                </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="w-full h-3 bg-slate-100 rounded-full mb-6 overflow-hidden">
                                <div
                                    className="h-full bg-msajce-dark rounded-full flex items-center justify-end px-2"
                                    style={{ width: `${p.percentage}%` }}
                                >
                                    <div className="w-1.5 h-1.5 bg-white rounded-full shadow-sm animate-pulse"></div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 rounded-xl bg-slate-50">
                                    <p className="text-xs font-bold text-slate-500 uppercase mb-1">Units Covered</p>
                                    <p className="text-lg font-bold text-slate-800">{p.units_completed} / {p.total_units}</p>
                                </div>
                                <div className="p-4 rounded-xl bg-msajce-mint/30 border border-msajce-mint">
                                    <p className="text-xs font-bold text-[#0E5C43] uppercase mb-1">Topics Remaining</p>
                                    <p className="text-sm font-medium text-msajce-dark">{p.topics_remaining}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
