import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { mockDb } from '../data/mockData'
import clsx from 'clsx'

export default function PublicStatusTracker() {
    const navigate = useNavigate()
    const [searchId, setSearchId] = useState('')
    const [mobile, setMobile] = useState('')
    const [statusData, setStatusData] = useState<any>(null)
    const [error, setError] = useState('')

    const handleTrack = (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        const res = mockDb.admissions.getStatus(searchId, mobile)
        if (res) {
            setStatusData(res)
        } else {
            setError('No record found for the provided details')
            setStatusData(null)
        }
    }

    const stages = [
        { key: 'enquiry_pending', label: 'Enquiry Pending', icon: 'fa-paper-plane' },
        { key: 'enquiry_approved', label: 'Enquiry Approved', icon: 'fa-check-circle' },
        { key: 'application_submitted', label: 'Application Submitted', icon: 'fa-file-alt' },
        { key: 'application_approved', label: 'Application Approved', icon: 'fa-clipboard-check' },
        { key: 'admitted', label: 'Enrolled', icon: 'fa-user-graduate' }
    ]

    const getCurrentStageIndex = () => {
        if (!statusData) return -1
        return stages.findIndex(s => s.key === statusData.status)
    }

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center py-12 px-4">
            <div className="w-full max-w-4xl">
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-black text-msajce-dark italic tracking-tighter">
                        ADMISSION <span className="text-msajce-mint">TRACKER</span>
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium">Check your application progress</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1">
                        <form onSubmit={handleTrack} className="erp-card p-6 space-y-4">
                            <div>
                                <label className="erp-label">Enquiry / App ID</label>
                                <input
                                    required
                                    type="text"
                                    className="erp-input w-full"
                                    placeholder="ENQ... or APP..."
                                    value={searchId}
                                    onChange={e => setSearchId(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="erp-label">Mobile Number</label>
                                <input
                                    required
                                    type="tel"
                                    className="erp-input w-full"
                                    value={mobile}
                                    onChange={e => setMobile(e.target.value)}
                                />
                            </div>
                            {error && <p className="text-red-500 text-[10px] font-bold">{error}</p>}
                            <button className="erp-btn-primary w-full py-3">Track Status</button>
                            <button
                                type="button"
                                onClick={() => navigate('/enquiry')}
                                className="w-full text-slate-400 text-xs font-bold hover:text-msajce-dark"
                            >
                                New Enquiry? Submit here
                            </button>
                        </form>
                    </div>

                    <div className="lg:col-span-2">
                        {statusData ? (
                            <div className="erp-card p-8 space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-800">{statusData.data.full_name || statusData.data.applicant_name}</h3>
                                        <p className="text-sm font-mono text-slate-500">{statusData.data.id}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-black text-slate-400 uppercase">Department</p>
                                        <p className="font-bold text-msajce-dark">{statusData.data.department_interested || statusData.data.department_selected}</p>
                                    </div>
                                </div>

                                {/* Stepper */}
                                <div className="relative">
                                    <div className="absolute top-5 left-0 w-full h-0.5 bg-slate-100 -z-0"></div>
                                    <div className="flex justify-between relative z-10">
                                        {stages.map((stage, idx) => {
                                            const isPassed = idx <= getCurrentStageIndex()
                                            return (
                                                <div key={stage.key} className="flex flex-col items-center gap-2 max-w-[80px]">
                                                    <div className={clsx(
                                                        "w-10 h-10 rounded-full flex items-center justify-center text-sm transition-all duration-500 shadow-sm border-2",
                                                        isPassed ? "bg-msajce-mint border-msajce-mint text-msajce-dark scale-110" : "bg-white border-slate-100 text-slate-300"
                                                    )}>
                                                        <i className={clsx("fas", stage.icon)}></i>
                                                    </div>
                                                    <span className={clsx(
                                                        "text-[9px] font-bold text-center",
                                                        isPassed ? "text-msajce-dark" : "text-slate-400"
                                                    )}>{stage.label}</span>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>

                                {statusData.status === 'enquiry_approved' && (
                                    <div className="bg-msajce-mint/10 p-6 rounded-2xl border border-msajce-mint/30 text-center space-y-4">
                                        <p className="text-sm font-bold text-msajce-dark">Congratulations! Your enquiry is approved. Please proceed with the full application form.</p>
                                        <button
                                            onClick={() => navigate(`/apply?enquiryId=${statusData.data.id}`)}
                                            className="bg-msajce-dark text-white px-8 py-3 rounded-xl font-bold text-sm shadow-lg hover:translate-y-[-2px] transition-all"
                                        >
                                            Apply Now
                                        </button>
                                    </div>
                                )}

                                {statusData.status === 'enquiry_rejected' && (
                                    <div className="bg-red-50 p-6 rounded-2xl border border-red-100 text-center">
                                        <p className="text-sm font-bold text-red-600">Your enquiry was not approved.</p>
                                        <p className="text-xs text-red-400 mt-1">Reason: {statusData.data.rejection_reason}</p>
                                    </div>
                                )}

                                {statusData.status === 'admitted' && (
                                    <div className="bg-purple-50 p-6 rounded-2xl border border-purple-100 text-center space-y-2">
                                        <p className="text-lg font-black text-purple-700 italic">ADMISSION CONFIRMED!</p>
                                        <p className="text-sm font-bold text-purple-600">Please check your email for login credentials.</p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="h-[400px] flex flex-col items-center justify-center text-slate-300 gap-4 border-2 border-dashed border-slate-100 rounded-3xl">
                                <i className="fas fa-search-location text-6xl"></i>
                                <p className="font-bold">Enter your details to track status</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
