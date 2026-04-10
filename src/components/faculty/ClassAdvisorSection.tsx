import { useState, useEffect, useCallback } from 'react'
import { mockDb } from '../../data/mockData'
import { useAuth } from '../../context/AuthContext'
import { toast } from 'react-hot-toast'
import type { ODRequest } from '../../types/database'
import { format } from 'date-fns'

/** Safely format a date string; returns a fallback on invalid input. */
function safeFormatDate(dateStr: string, fmt: string): string {
    try {
        const d = new Date(dateStr)
        if (isNaN(d.getTime())) return dateStr || 'N/A'
        return format(d, fmt)
    } catch {
        return dateStr || 'N/A'
    }
}

export default function ClassAdvisorSection() {
    const { session } = useAuth()
    const [requests, setRequests] = useState<ODRequest[]>([])
    const [selectedOD, setSelectedOD] = useState<ODRequest | null>(null)
    const [rejectionReason, setRejectionReason] = useState('')
    const [showRejectModal, setShowRejectModal] = useState(false)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    /** Fetch pending OD requests with error handling. */
    const fetchRequests = useCallback(() => {
        try {
            const data = mockDb.od.getByStage('hod')
            setRequests(data)
            setError(null)
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to load OD requests'
            setError(message)
            toast.error(message)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchRequests()
    }, [fetchRequests])

    const handleApprove = (id: string) => {
        if (!session?.user?.id) {
            toast.error('User session not found. Please log in again.')
            return
        }
        try {
            mockDb.od.approve(id, session.user.id)
            toast.success('Approved and forwarded to HOD!')
            fetchRequests()
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to approve OD request'
            toast.error(message)
        }
    }

    const handleReject = () => {
        if (!selectedOD || !rejectionReason.trim() || !session?.user?.id) {
            toast.error('Rejection reason is mandatory')
            return
        }
        try {
            mockDb.od.reject(selectedOD.id, session.user.id, rejectionReason)
            toast.error('OD Request Rejected')
            setShowRejectModal(false)
            setRejectionReason('')
            setSelectedOD(null)
            fetchRequests()
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to reject OD request'
            toast.error(message)
        }
    }

    return (
        <div className="space-y-6">
            <div className="page-header">
                <h1>Class Advisor Dashboard</h1>
                <p>Review and verify OD requests from students in your class.</p>
            </div>

            <div className="erp-card p-6">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-msajce-dark">Requested ODs</h2>
                    <span className="badge-primary">{requests.length} Pending</span>
                </div>

                {loading ? (
                    <div className="p-12 text-center">
                        <i className="fas fa-circle-notch fa-spin text-4xl text-msajce-mint mb-4"></i>
                        <p className="font-bold text-slate-500">Loading OD requests...</p>
                    </div>
                ) : error ? (
                    <div className="p-12 text-center text-red-500 bg-red-50 rounded-2xl border border-dashed border-red-200">
                        <i className="fas fa-exclamation-triangle text-4xl mb-4"></i>
                        <p className="font-semibold text-lg">Failed to Load Requests</p>
                        <p className="text-sm mb-4">{error}</p>
                        <button
                            onClick={fetchRequests}
                            className="px-6 py-2.5 bg-msajce-dark text-white rounded-xl font-bold text-sm hover:bg-msajce-mint hover:text-msajce-dark transition-all shadow-md"
                        >
                            <i className="fas fa-redo mr-2"></i> Retry
                        </button>
                    </div>
                ) : requests.length === 0 ? (
                    <div className="p-12 text-center text-slate-500 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                        <i className="fas fa-check-circle text-4xl mb-4 text-emerald-500"></i>
                        <p className="font-semibold text-lg">Clean Slate!</p>
                        <p className="text-sm">No pending OD requests for your class.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {requests.map(req => (
                            <div key={req.id} className="erp-card p-6 hover:shadow-lg transition-all border-l-4 border-l-msajce-mint">
                                <div className="flex flex-col md:flex-row justify-between gap-6">
                                    <div className="flex gap-4">
                                        <div className="w-12 h-12 rounded-full bg-msajce-mint/20 text-msajce-dark flex items-center justify-center font-black text-xl">
                                            {req.student_name.charAt(0)}
                                        </div>
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-bold text-lg text-slate-800">{req.student_name}</h3>
                                                <span className="text-xs bg-slate-100 font-mono text-slate-500 px-2 py-1 rounded">{req.reg_no}</span>
                                            </div>
                                            <p className="text-sm text-slate-500 font-medium">{req.department} • Year {req.year}</p>

                                            <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                                                <p className="text-xs font-black text-msajce-dark uppercase tracking-widest mb-1">Reason for OD</p>
                                                <p className="text-slate-700 font-bold">{req.event_name}</p>
                                                <div className="flex items-center gap-4 mt-3 text-xs text-slate-500 font-bold">
                                                    <span><i className="far fa-calendar-alt mr-2 text-msajce-mint"></i> {safeFormatDate(req.from_date, 'dd MMM yyyy')} - {safeFormatDate(req.to_date, 'dd MMM yyyy')}</span>
                                                    {req.proof_url && (
                                                        <a href={req.proof_url} target="_blank" rel="noreferrer" className="text-msajce-mint hover:underline">
                                                            <i className="fas fa-file-alt mr-2"></i> View Proof
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex md:flex-col justify-end gap-3 min-w-[150px]">
                                        <button
                                            onClick={() => handleApprove(req.id)}
                                            className="px-6 py-2.5 bg-msajce-dark text-white rounded-xl font-bold text-sm hover:bg-msajce-mint hover:text-msajce-dark transition-all shadow-md flex-1"
                                        >
                                            <i className="fas fa-check mr-2"></i> Approve
                                        </button>
                                        <button
                                            onClick={() => { setSelectedOD(req); setShowRejectModal(true); }}
                                            className="px-6 py-2.5 bg-red-50 text-red-600 rounded-xl font-bold text-sm hover:bg-red-600 hover:text-white transition-all border border-red-100 flex-1"
                                        >
                                            <i className="fas fa-times mr-2"></i> Reject
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Rejection Modal */}
            {showRejectModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-8">
                            <h3 className="text-2xl font-black text-msajce-dark mb-2">Provide Rejection Reason</h3>
                            <p className="text-slate-500 text-sm mb-6 font-medium">This reason will be shared with {selectedOD?.student_name} and recorded in the audit logs.</p>

                            <textarea
                                className="erp-input w-full h-32 resize-none p-4"
                                placeholder="Why is this request being rejected? (Mandatory)"
                                value={rejectionReason}
                                onChange={e => setRejectionReason(e.target.value)}
                            ></textarea>

                            <div className="flex gap-4 mt-8">
                                <button
                                    onClick={() => { setShowRejectModal(false); setRejectionReason(''); }}
                                    className="px-6 py-3 bg-slate-100 text-slate-600 rounded-2xl font-bold flex-1 hover:bg-slate-200 transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleReject}
                                    className="px-6 py-3 bg-red-600 text-white rounded-2xl font-bold flex-1 hover:bg-red-700 transition-all shadow-lg"
                                >
                                    Confirm Reject
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
