import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { mockDb } from '../../data/mockData'
import { toast } from 'react-hot-toast'

export default function SingleODSection() {
    const { session } = useAuth()
    const user = session?.user

    const [formData, setFormData] = useState({
        event_name: '',
        from_date: '',
        to_date: '',
        proof_url: ''
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!user) return

        if (!formData.event_name || !formData.from_date || !formData.to_date) {
            toast.error('Please fill all required fields')
            return
        }

        mockDb.od.submit(formData, user)
        toast.success('OD Request submitted to Class Advisor!')
        setFormData({ event_name: '', from_date: '', to_date: '', proof_url: '' })
    }

    return (
        <div className="space-y-6">
            <div className="page-header">
                <h1>Apply Single OD</h1>
                <p>Submit individual On-Duty requests for events and seminars</p>
            </div>

            <div className="erp-card p-6 max-w-2xl mx-auto">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Student Name</label>
                            <input type="text" className="erp-input w-full bg-slate-100" value={user?.name || ''} readOnly />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Register Number</label>
                            <input type="text" className="erp-input w-full bg-slate-100" value={user?.reg_no || ''} readOnly />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                            <input type="text" className="erp-input w-full bg-slate-100" value={user?.department || ''} readOnly />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Year</label>
                            <input type="text" className="erp-input w-full bg-slate-100" value={user?.year || ''} readOnly />
                        </div>
                    </div>

                    <div className="divider"></div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Event Name *</label>
                        <input
                            type="text"
                            className="erp-input w-full"
                            placeholder="e.g. Technical Symposium, Hackathon"
                            value={formData.event_name}
                            onChange={e => setFormData({ ...formData, event_name: e.target.value })}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">From Date *</label>
                            <input
                                type="date"
                                className="erp-input w-full"
                                value={formData.from_date}
                                onChange={e => setFormData({ ...formData, from_date: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">To Date *</label>
                            <input
                                type="date"
                                className="erp-input w-full"
                                value={formData.to_date}
                                onChange={e => setFormData({ ...formData, to_date: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Event Proof (URL/Drive Link)</label>
                        <input
                            type="text"
                            className="erp-input w-full"
                            placeholder="Paste link to invitation or poster"
                            value={formData.proof_url}
                            onChange={e => setFormData({ ...formData, proof_url: e.target.value })}
                        />
                        <p className="text-xs text-slate-500 mt-1">Note: Proof is mandatory for final approval by Principal.</p>
                    </div>

                    <div className="pt-4">
                        <button type="submit" className="erp-btn-primary w-full py-3">
                            <i className="fas fa-paper-plane mr-2"></i> Submit OD Request
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
