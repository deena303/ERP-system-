import { useState, useMemo } from 'react'
import { mockDb } from '../../data/mockData'
import { useAuth } from '../../context/AuthContext'
import type { UserRole, FeePayment, FeeStructure, FeeCategory } from '../../types/database'
import toast from 'react-hot-toast'
import clsx from 'clsx'

interface FeeManagementSectionProps {
    userRole: UserRole
}

const CATEGORY_ICONS: Record<FeeCategory, string> = {
    tuition: 'fa-graduation-cap',
    exam: 'fa-file-invoice',
    transport: 'fa-bus',
    hostel: 'fa-bed',
    fine: 'fa-exclamation-triangle',
    other: 'fa-coins'
}

export default function FeeManagementSection({ userRole }: FeeManagementSectionProps) {
    const { session } = useAuth()
    const [activeTab, setActiveTab] = useState<'status' | 'history' | 'admin' | 'structures'>('status')
    const [showAddModal, setShowAddModal] = useState(false)
    const [newStructure, setNewStructure] = useState<Partial<FeeStructure>>({
        category: 'tuition',
        semester: 1,
        department: 'General',
        amount: 0,
        due_date: new Date().toISOString().split('T')[0]
    })

    // For Student/Parent
    const payments = useMemo(() => {
        if (!session?.user?.id) return []
        return mockDb.fees.getPaymentsByStudent(session.user.id)
    }, [session?.user?.id])

    const totalDue = payments.reduce((sum, p) => sum + (p.status !== 'paid' ? (p.amount_due - p.amount_paid) : 0), 0)

    // For Admin
    const analytics = useMemo(() => mockDb.fees.getAnalytics(), [])
    const allPayments = useMemo(() => mockDb.fees.getAllPayments ? mockDb.fees.getAllPayments() : [], [])
    const allStructures = useMemo(() => mockDb.fees.getStructures(), [])

    const handleSaveStructure = () => {
        if (newStructure.amount && newStructure.amount < 0) {
            toast.error('Amount cannot be negative')
            return
        }
        mockDb.fees.saveStructure(newStructure as FeeStructure)
        toast.success('Fee structure saved successfully')
        setShowAddModal(false)
    }

    const handleDownloadReceipt = (payment: FeePayment) => {
        toast.success(`Downloading receipt ${payment.receipt_no}...`)
    }

    const handlePayNow = (payment: FeePayment) => {
        toast.promise(
            new Promise((resolve) => setTimeout(resolve, 1500)),
            {
                loading: 'Processing payment...',
                success: 'Payment successful! Receipt generated.',
                error: 'Payment failed.'
            }
        )
    }

    const isAdmin = ['super-admin', 'executive-admin', 'junior-admin', 'hod', 'faculty'].includes(userRole) // Faculty often assist in info

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="page-header flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-black text-slate-800 tracking-tight">Fee Management</h1>
                    <p className="text-slate-500 font-medium">Institutional Financial Records & Dues</p>
                </div>
                {(userRole === 'student' || userRole === 'parent') && totalDue > 0 && (
                    <div className="bg-red-50 text-red-700 px-5 py-2.5 rounded-2xl border-2 border-red-100 flex items-center gap-3 shadow-sm">
                        <i className="fas fa-exclamation-circle animate-pulse text-lg"></i>
                        <div>
                            <p className="text-[10px] font-black uppercase opacity-60 leading-none">Total Dues</p>
                            <p className="font-black text-xl leading-none mt-1">₹{totalDue.toLocaleString()}</p>
                        </div>
                    </div>
                )}
            </div>

            {/* TAB NAVIGATION */}
            <div className="flex gap-2 mb-8 bg-slate-100 p-1.5 rounded-2xl w-fit">
                {(userRole === 'student' || userRole === 'parent') && (
                    <>
                        <button
                            onClick={() => setActiveTab('status')}
                            className={clsx("px-5 py-2.5 rounded-xl text-sm font-bold transition-all", activeTab === 'status' ? "bg-white text-msajce-dark shadow-md scale-105" : "text-slate-500 hover:text-slate-700")}
                        >
                            <i className="fas fa-wallet mr-2"></i>Payment Status
                        </button>
                        <button
                            onClick={() => setActiveTab('history')}
                            className={clsx("px-5 py-2.5 rounded-xl text-sm font-bold transition-all", activeTab === 'history' ? "bg-white text-msajce-dark shadow-md scale-105" : "text-slate-500 hover:text-slate-700")}
                        >
                            <i className="fas fa-history mr-2"></i>History
                        </button>
                    </>
                )}
                {isAdmin && (
                    <>
                        <button
                            onClick={() => setActiveTab('admin')}
                            className={clsx("px-5 py-2.5 rounded-xl text-sm font-bold transition-all", activeTab === 'admin' ? "bg-white text-msajce-dark shadow-md scale-105" : "text-slate-500 hover:text-slate-700")}
                        >
                            <i className="fas fa-chart-line mr-2"></i>Dashboard
                        </button>
                        <button
                            onClick={() => setActiveTab('structures')}
                            className={clsx("px-5 py-2.5 rounded-xl text-sm font-bold transition-all", activeTab === 'structures' ? "bg-white text-msajce-dark shadow-md scale-105" : "text-slate-500 hover:text-slate-700")}
                        >
                            <i className="fas fa-file-invoice-dollar mr-2"></i>Structures
                        </button>
                    </>
                )}
            </div>

            {/* CONTENT AREA */}
            <div className="space-y-8">
                {activeTab === 'status' && (userRole === 'student' || userRole === 'parent') && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {payments.filter(p => p.status !== 'paid').map(p => (
                            <div key={p.id} className="erp-card p-6 border-l-8 border-l-amber-500 relative overflow-hidden group hover:shadow-xl transition-all h-full flex flex-col justify-between">
                                <div className="absolute -top-4 -right-4 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                                    <i className={`fas ${CATEGORY_ICONS[p.category]} text-8xl`}></i>
                                </div>
                                <div>
                                    <div className="flex justify-between items-start mb-6">
                                        <div>
                                            <span className="px-3 py-1 bg-slate-100 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-500">{p.category} Fee</span>
                                            <h3 className="text-xl font-black text-slate-800 mt-2">Semester {p.semester} Dues</h3>
                                        </div>
                                        <span className={clsx(
                                            "px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-tighter shadow-sm",
                                            p.status === 'pending' ? "bg-red-500 text-white" : "bg-amber-500 text-white"
                                        )}>
                                            {p.status}
                                        </span>
                                    </div>
                                    <div className="space-y-4 mb-6">
                                        <div>
                                            <p className="text-4xl font-black text-slate-900 tracking-tight">₹{(p.amount_due - p.amount_paid).toLocaleString()}</p>
                                            <p className="text-xs text-slate-400 font-bold uppercase mt-1">Balance to be Paid</p>
                                        </div>
                                        {p.scholarship_applied > 0 && (
                                            <div className="bg-msajce-mint/10 p-3 rounded-xl border border-msajce-mint/20 flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <i className="fas fa-gift text-msajce-dark"></i>
                                                    <span className="text-xs font-bold text-msajce-dark">Scholarship</span>
                                                </div>
                                                <span className="text-sm font-black text-msajce-dark">- ₹{p.scholarship_applied.toLocaleString()}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <button
                                    onClick={() => handlePayNow(p)}
                                    className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black hover:bg-slate-800 transition-all shadow-lg hover:shadow-slate-200"
                                >
                                    Proceed to Gateway ₹{(p.amount_due - p.amount_paid).toLocaleString()}
                                </button>
                            </div>
                        ))}
                        {payments.filter(p => p.status !== 'paid').length === 0 && (
                            <div className="col-span-full erp-card p-20 text-center bg-msajce-mint/5 border-2 border-dashed border-msajce-mint/20">
                                <div className="w-20 h-20 bg-msajce-mint rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-msajce-mint/30">
                                    <i className="fas fa-check text-3xl text-white"></i>
                                </div>
                                <h3 className="text-2xl font-black text-slate-800">No Pending Dues</h3>
                                <p className="text-slate-500 font-medium max-w-sm mx-auto mt-2">Your institutional fees are up to date.</p>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'history' && (userRole === 'student' || userRole === 'parent') && (
                    <div className="section-card border-none shadow-xl">
                        <div className="section-card-header bg-slate-900 text-white rounded-t-3xl">
                            <h3 className="text-white">Transaction History</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="erp-table m-0">
                                <thead className="bg-[#f8f9fa]">
                                    <tr>
                                        <th>Date</th>
                                        <th>Fee Category</th>
                                        <th>Transaction ID</th>
                                        <th>Paid Amount</th>
                                        <th>Status</th>
                                        <th className="text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {payments.filter(p => p.status === 'paid' || (p.amount_paid > 0)).map(p => (
                                        <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="text-sm font-bold text-slate-600">{p.payment_date || 'N/A'}</td>
                                            <td>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-xl bg-msajce-mint/10 flex items-center justify-center text-msajce-dark">
                                                        <i className={`fas ${CATEGORY_ICONS[p.category]}`}></i>
                                                    </div>
                                                    <span className="text-sm font-black text-slate-800 capitalize">{p.category}</span>
                                                </div>
                                            </td>
                                            <td className="text-xs font-mono font-bold text-slate-400">{p.transaction_id || 'PENDING'}</td>
                                            <td className="text-base font-black text-slate-900">₹{p.amount_paid.toLocaleString()}</td>
                                            <td>
                                                <span className="px-3 py-1 bg-green-100 text-green-700 text-[10px] font-black uppercase tracking-widest rounded-full">Success</span>
                                            </td>
                                            <td className="text-right">
                                                <button
                                                    onClick={() => handleDownloadReceipt(p)}
                                                    className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-black hover:bg-msajce-dark hover:text-white transition-all"
                                                >
                                                    <i className="fas fa-file-pdf"></i> Receipt
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'admin' && isAdmin && (
                    <div className="space-y-8">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {[
                                { label: 'Total Collection', value: `₹${analytics.totalPaid.toLocaleString()}`, trend: '+12% from last sem', icon: 'fa-coins', color: 'bg-emerald-600' },
                                { label: 'Collection Rate', value: `${analytics.collectionRate}%`, trend: 'Target: 95%', icon: 'fa-percentage', color: 'bg-blue-600' },
                                { label: 'Total Due', value: `₹${(analytics.totalDue - analytics.totalPaid).toLocaleString()}`, trend: '45 students pending', icon: 'fa-hand-holding-usd', color: 'bg-amber-600' },
                                { label: 'Scholarships', value: '₹4.5L', trend: '12 active grants', icon: 'fa-award', color: 'bg-purple-600' },
                            ].map((stat, i) => (
                                <div key={i} className="erp-card p-6 relative overflow-hidden group">
                                    <div className={`absolute top-0 right-0 p-4 ${stat.color} text-white rounded-bl-3xl opacity-10 group-hover:opacity-20 transition-opacity`}>
                                        <i className={`fas ${stat.icon} text-4xl`}></i>
                                    </div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                                    <h3 className="text-3xl font-black text-slate-900 mt-1 mb-2 tracking-tight">{stat.value}</h3>
                                    <p className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                                        <i className="fas fa-chart-line scale-75"></i> {stat.trend}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="section-card border-none shadow-xl">
                            <div className="section-card-header flex justify-between items-center">
                                <h3>Institutional Collection Audit</h3>
                                <button className="erp-btn-ghost py-1.5 px-3 text-[10px] font-black"><i className="fas fa-download mr-1"></i> Full Report</button>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="erp-table m-0">
                                    <thead className="bg-[#f8f9fa]">
                                        <tr>
                                            <th>Student</th>
                                            <th>Category</th>
                                            <th>Date</th>
                                            <th>Amount</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {allPayments.map((p: FeePayment) => (
                                            <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                                                <td>
                                                    <p className="font-black text-slate-800 text-sm leading-none">{p.student_name}</p>
                                                    <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-tighter">{p.reg_no} | {p.department}</p>
                                                </td>
                                                <td className="text-sm font-bold text-slate-600 capitalize">{p.category}</td>
                                                <td className="text-sm font-bold text-slate-500">{p.payment_date || 'N/A'}</td>
                                                <td className="text-base font-black text-slate-900">₹{p.amount_paid.toLocaleString()}</td>
                                                <td>
                                                    <span className={clsx(
                                                        "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                                                        p.status === 'paid' ? "bg-green-100 text-green-700" : (p.status === 'pending' ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700")
                                                    )}>
                                                        {p.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'structures' && isAdmin && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <h2 className="text-lg font-black text-slate-800">Fee Configurator</h2>
                            <button
                                onClick={() => setShowAddModal(true)}
                                className="erp-btn-primary flex items-center gap-2 px-6 py-2.5 shadow-lg shadow-msajce-mint/20"
                            >
                                <i className="fas fa-plus"></i> Create Structure
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {allStructures.map(s => (
                                <div key={s.id} className="erp-card p-6 border-t-4 border-t-msajce-primary relative group">
                                    <button className="absolute top-4 right-4 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                                        <i className="fas fa-trash-alt"></i>
                                    </button>
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-msajce-dark border border-slate-100 shadow-sm">
                                            <i className={`fas ${CATEGORY_ICONS[s.category]}`}></i>
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">{s.category} Fee</h3>
                                            <p className="text-[10px] font-bold text-msajce-dark">{s.department}</p>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-end">
                                        <div>
                                            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">Amount</p>
                                            <p className="text-2xl font-black text-slate-900 tracking-tighter">₹{s.amount.toLocaleString()}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase">Semester</p>
                                            <p className="text-sm font-black text-slate-700">{s.semester}</p>
                                        </div>
                                    </div>
                                    <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
                                        <div className="flex items-center gap-2 overflow-hidden">
                                            <i className="fas fa-calendar-day text-[10px] text-slate-300"></i>
                                            <span className="text-[10px] font-bold text-slate-500 uppercase truncate">Due: {s.due_date}</span>
                                        </div>
                                        <button className="text-[10px] font-black text-blue-600 hover:underline">Edit</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* CREATE STRUCTURE MODAL */}
            {showAddModal && (
                <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-[32px] w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden">
                        <div className="bg-slate-900 p-8 text-white relative">
                            <h2 className="text-2xl font-black tracking-tight">Setup Fee Structure</h2>
                            <p className="text-slate-400 text-sm font-medium mt-1">Define institutional billing parameters</p>
                            <button onClick={() => setShowAddModal(false)} className="absolute top-8 right-8 text-slate-400 hover:text-white transition-colors">
                                <i className="fas fa-times text-xl"></i>
                            </button>
                        </div>
                        <div className="p-8 space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-1">
                                    <label className="erp-label !mb-1">Category</label>
                                    <select
                                        className="erp-input w-full"
                                        value={newStructure.category}
                                        onChange={e => setNewStructure(p => ({ ...p, category: e.target.value as FeeCategory }))}
                                    >
                                        <option value="tuition">Tuition Fee</option>
                                        <option value="exam">Exam Fee</option>
                                        <option value="transport">Transport Fee</option>
                                        <option value="hostel">Hostel Fee</option>
                                        <option value="fine">Fine/Penalty</option>
                                        <option value="other">Misc. Fee</option>
                                    </select>
                                </div>
                                <div className="col-span-1">
                                    <label className="erp-label !mb-1">Semester</label>
                                    <select
                                        className="erp-input w-full"
                                        value={newStructure.semester}
                                        onChange={e => setNewStructure(p => ({ ...p, semester: Number(e.target.value) }))}
                                    >
                                        {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s}>Sem {s}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="erp-label !mb-1">Department Mapping</label>
                                <select
                                    className="erp-input w-full"
                                    value={newStructure.department}
                                    onChange={e => setNewStructure(p => ({ ...p, department: e.target.value }))}
                                >
                                    <option>General</option>
                                    <option>Computer Science</option>
                                    <option>Electronics</option>
                                    <option>Mechanical</option>
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="erp-label !mb-1">Amount (₹)</label>
                                    <input
                                        type="number"
                                        className="erp-input w-full font-black text-lg"
                                        placeholder="0.00"
                                        value={newStructure.amount}
                                        onChange={e => setNewStructure(p => ({ ...p, amount: Number(e.target.value) }))}
                                    />
                                </div>
                                <div>
                                    <label className="erp-label !mb-1">Due Date</label>
                                    <input
                                        type="date"
                                        className="erp-input w-full"
                                        value={newStructure.due_date}
                                        onChange={e => setNewStructure(p => ({ ...p, due_date: e.target.value }))}
                                    />
                                </div>
                            </div>
                            <button
                                onClick={handleSaveStructure}
                                className="w-full bg-msajce-primary text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-msajce-primary/20 hover:shadow-msajce-primary/40 hover:-translate-y-0.5 transition-all mt-4"
                            >
                                Activate Fee Structure
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
