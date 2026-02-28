import { useMemo } from 'react'
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, Legend
} from 'recharts'
import { mockDb } from '../../data/mockData'
import clsx from 'clsx'

const COLORS = ['#05352c', '#10b981', '#fbbf24', '#f87171', '#6366f1']

export default function AnalyticsDashboard() {
    const resultsData = useMemo(() => mockDb.examination.getResultsAnalytics(), [])
    const attendanceData = useMemo(() => mockDb.examination.getAttendanceTrends(), [])
    const feeAnalytics = useMemo(() => mockDb.fees.getAnalytics(), [])
    const admissionStats = useMemo(() => mockDb.admission.getSeatStatus(), [])

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 space-y-6 pb-12">
            <div className="page-header">
                <h1 className="text-2xl font-black text-slate-800">Advanced Analytics</h1>
                <p className="text-slate-500">Real-time institutional performance metrics and data trends</p>
            </div>

            {/* TOP KPI STRIP */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="erp-card p-6 bg-msajce-dark text-white">
                    <p className="text-[10px] font-black uppercase text-msajce-mint mb-1">Total Pass %</p>
                    <h3 className="text-3xl font-black">82.4%</h3>
                    <p className="text-xs text-white/50 mt-2 font-medium">↑ 2.1% from last sem</p>
                </div>
                <div className="erp-card p-6 bg-white border-none shadow-sm shadow-slate-200">
                    <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Avg Attendance</p>
                    <h3 className="text-3xl font-black text-slate-800">86.5%</h3>
                    <p className="text-xs text-slate-500 mt-2 font-medium">Within target range</p>
                </div>
                <div className="erp-card p-6 bg-white border-none shadow-sm shadow-slate-200">
                    <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Seats Filled</p>
                    <h3 className="text-3xl font-black text-slate-800">245 / 300</h3>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3">
                        <div className="bg-msajce-mint h-full rounded-full" style={{ width: '81%' }}></div>
                    </div>
                </div>
                <div className="erp-card p-6 bg-amber-50 border-none shadow-sm shadow-amber-100">
                    <p className="text-[10px] font-black uppercase text-amber-600 mb-1">Revenue Target</p>
                    <h3 className="text-3xl font-black text-amber-900">₹8.2M</h3>
                    <p className="text-xs text-amber-700 mt-2 font-medium">92% Collected</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* RESULTS CHART */}
                <div className="erp-card p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-sm font-bold text-slate-800">Dept-wise Pass Percentage</h3>
                        <div className="flex gap-2">
                            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-msajce-dark"></div><span className="text-[10px] font-bold text-slate-400">Pass</span></div>
                            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-400"></div><span className="text-[10px] font-bold text-slate-400">Fail</span></div>
                        </div>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={resultsData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="dept" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} domain={[0, 100]} />
                                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                                <Bar dataKey="pass" fill="#05352c" radius={[4, 4, 0, 0]} barSize={30} />
                                <Bar dataKey="fail" fill="#f87171" radius={[4, 4, 0, 0]} barSize={30} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* ATTENDANCE TREND */}
                <div className="erp-card p-6">
                    <h3 className="text-sm font-bold text-slate-800 mb-6">Weekly Attendance Trend</h3>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={attendanceData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} domain={[60, 100]} />
                                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                                <Line type="monotone" dataKey="avg" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* ADMISSION PIE CHART */}
                <div className="erp-card p-6">
                    <h3 className="text-sm font-bold text-slate-800 mb-6">Seat Allocation Status</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                        <div className="h-[250px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={admissionStats}
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="students"
                                        nameKey="department"
                                    >
                                        {admissionStats.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="space-y-4">
                            {admissionStats.map((stat, i) => (
                                <div key={stat.department} className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                                        <span className="text-xs font-bold text-slate-600">{stat.department}</span>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs font-black text-slate-800">{stat.students} / {stat.capacity}</p>
                                        <p className="text-[10px] text-slate-400">{Math.round((stat.students / stat.capacity) * 100)}% filled</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* REVENUE AREA CHART */}
                <div className="erp-card p-6">
                    <h3 className="text-sm font-bold text-slate-800 mb-6">Revenue & Collections</h3>
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={[
                                { month: 'Jan', rev: 4000, collect: 2400 },
                                { month: 'Feb', rev: 3000, collect: 1398 },
                                { month: 'Mar', rev: 2000, collect: 9800 },
                                { month: 'Apr', rev: 2780, collect: 3908 },
                                { month: 'May', rev: 1890, collect: 4800 },
                                { month: 'Jun', rev: 2390, collect: 3800 },
                            ]}>
                                <defs>
                                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#05352c" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#05352c" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                                <Area type="monotone" dataKey="rev" stroke="#05352c" fillOpacity={1} fill="url(#colorRev)" strokeWidth={3} />
                                <Area type="monotone" dataKey="collect" stroke="#fbbf24" fillOpacity={0} strokeWidth={3} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    )
}
