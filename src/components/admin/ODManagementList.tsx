import { useState } from 'react'
import { mockDb } from '../../data/mockData'
import { useAuth } from '../../context/AuthContext'
import { toast } from 'react-hot-toast'
import type { ODRequest, ODStage } from '../../types/database'
import { format } from 'date-fns'

interface Props {
    stage: ODStage
    title: string
}

export default function ODManagementList({ stage, title }: Props) {
    const { session } = useAuth()
    const [requests, setRequests] = useState<ODRequest[]>(mockDb.od.getByStage(stage))
    const [selectedOD, setSelectedOD] = useState<ODRequest | null>(null)
    const [rejectionReason, setRejectionReason] = useState('')
    const [showRejectModal, setShowRejectModal] = useState(false)

    const handleApprove = (id: string) => {
        if (!session?.user?.id) return
        mockDb.od.approve(id, session.user.id)
        toast.success('OD Request Forwarded to Next Level!')
        setRequests(mockDb.od.getByStage(stage))
    }

    const handleReject = () => {
        if (!selectedOD || !rejectionReason.trim() || !session?.user?.id) {
            toast.error('Rejection reason is mandatory')
            return
        }
        mockDb.od.reject(selectedOD.id, session.user.id, rejectionReason)
        toast.error('OD Request Rejected')
        setShowRejectModal(false)
        setRejectionReason('')
        setSelectedOD(null)
        setRequests(mockDb.od.getByStage(stage))
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-msajce-dark">{title}</h2>
                <span className="badge-primary">{requests.length} Pending</span>
            </div>

            {requests.length === 0 ? (
                <div className="erp-card p-8 text-center text-slate-500">
                    <i className="fas fa-check-circle text-4xl mb-4 text-emerald-500"></i>
                    <p>No pending OD requests for this stage.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {requests.map(req => (
                        <div key={req.id} className="erp-card p-5 border-l-4 border-l-msajce-primary">
                            <div className="flex flex-col md:flex-row justify-between gap-4">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-bold text-slate-800">{req.student_name}</h3>
                                        <span className="text-xs bg-slate-100 px-2 py-1 rounded">{req.reg_no}</span>
                                    </div>
                                    <p className="text-sm text-slate-600">
                                        {req.department} • Year {req.year}
                                    </p>
                                    <div className="mt-3">
                                        <span className="text-xs font-bold text-msajce-primary uppercase tracking-wider">Event: {req.event_name}</span>
                                        <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
                                            <span><i className="far fa-calendar-alt mr-1"></i> {format(new Date(req.from_date), 'dd MMM')} - {format(new Date(req.to_date), 'dd MMM')}</span>
                                            {req.proof_url && (
                                                <a href={req.proof_url} target="_blank" rel="noreferrer" className="text-msajce-primary hover:underline">
                                                    <i className="fas fa-external-link-alt mr-1"></i> View Proof
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => { setSelectedOD(req); setShowRejectModal(true); }}
                                        className="erp-btn-secondary bg-red-50 text-red-600 hover:bg-red-100 border-red-200"
                                    >
                                        Reject
                                    </button>
                                    <button
                                        onClick={() => handleApprove(req.id)}
                                        className="erp-btn-primary"
                                    >
                                        Approve & Forward
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Rejection Modal */}
            {showRejectModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-6">
                            <h3 className="text-xl font-bold text-slate-800 mb-2">Reject OD Request</h3>
                            <p className="text-slate-500 text-sm mb-4">Please provide a reason for rejecting {selectedOD?.student_name}&apos;s request. This will be visible to the student.</p>

                            <textarea
                                className="erp-input w-full h-32 resize-none"
                                placeholder="Mandatory rejection reason..."
                                value={rejectionReason}
                                onChange={e => setRejectionReason(e.target.value)}
                            ></textarea>

                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={() => { setShowRejectModal(false); setRejectionReason(''); }}
                                    className="erp-btn-secondary flex-1"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleReject}
                                    className="erp-btn-primary bg-red-600 hover:bg-red-700 flex-1"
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
