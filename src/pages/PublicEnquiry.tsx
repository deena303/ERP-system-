import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { mockDb } from '../data/mockData'
import toast from 'react-hot-toast'

export default function PublicEnquiry() {
    const navigate = useNavigate()
    const [formData, setFormData] = useState({
        full_name: '',
        email: '',
        mobile: '',
        state: '',
        city: '',
        course_interested: 'B.E.',
        department_interested: 'Computer Science',
        hsc_percentage: '',
        message: ''
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        const id = mockDb.admissions.submitEnquiry({
            ...formData,
            hsc_percentage: Number(formData.hsc_percentage)
        })
        toast.success(`Enquiry submitted! ID: ${id}`, { duration: 6000 })
        navigate('/application-status')
    }

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center py-12 px-4 font-sans">
            <header className="w-full max-w-4xl bg-white/80 backdrop-blur-md rounded-3xl border border-white shadow-sm p-8 mb-10 border-t-4 border-t-msajce-dark flex flex-col items-center text-center">
                <img
                    src="/img/msajce_logo.png"
                    alt="MSAJCE Logo"
                    className="w-[240px] md:w-[450px] h-auto object-contain transition-all hover:scale-105"
                />
                <div className="mt-6 flex flex-col items-center">
                    <h1 className="text-3xl font-black text-msajce-dark italic tracking-tighter uppercase leading-none">
                        ADMISSION <span className="text-msajce-mint">ENQUIRY 2026</span>
                    </h1>
                    <div className="h-1.5 w-24 bg-msajce-mint mt-4 rounded-full"></div>
                    <p className="text-slate-500 mt-4 font-bold text-sm md:text-base">Start your journey with MSAJCE. Fill the form below.</p>
                </div>
            </header>

            <div className="w-full max-w-4xl">
                <form onSubmit={handleSubmit} className="erp-card p-10 space-y-8 shadow-2xl border-none">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-1">
                            <label className="erp-label">Full Name</label>
                            <input
                                required
                                type="text"
                                className="erp-input w-full"
                                value={formData.full_name}
                                onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="erp-label">Email Address</label>
                            <input
                                required
                                type="email"
                                className="erp-input w-full"
                                value={formData.email}
                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="erp-label">Mobile Number</label>
                            <input
                                required
                                type="tel"
                                className="erp-input w-full"
                                value={formData.mobile}
                                onChange={e => setFormData({ ...formData, mobile: e.target.value })}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="erp-label">HSC Percentage</label>
                            <input
                                required
                                type="number"
                                step="0.01"
                                className="erp-input w-full"
                                value={formData.hsc_percentage}
                                onChange={e => setFormData({ ...formData, hsc_percentage: e.target.value })}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="erp-label">State</label>
                            <input
                                required
                                type="text"
                                className="erp-input w-full"
                                value={formData.state}
                                onChange={e => setFormData({ ...formData, state: e.target.value })}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="erp-label">City</label>
                            <input
                                required
                                type="text"
                                className="erp-input w-full"
                                value={formData.city}
                                onChange={e => setFormData({ ...formData, city: e.target.value })}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="erp-label">Course Interested</label>
                            <select
                                className="erp-input w-full"
                                value={formData.course_interested}
                                onChange={e => setFormData({ ...formData, course_interested: e.target.value })}
                            >
                                <option>B.E.</option>
                                <option>B.Tech.</option>
                                <option>M.E.</option>
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="erp-label">Department Interested</label>
                            <select
                                className="erp-input w-full"
                                value={formData.department_interested}
                                onChange={e => setFormData({ ...formData, department_interested: e.target.value })}
                            >
                                <option>Computer Science</option>
                                <option>Electronics</option>
                                <option>Mechanical</option>
                                <option>Information Technology</option>
                            </select>
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="erp-label">Message (Optional)</label>
                        <textarea
                            rows={3}
                            className="erp-input w-full"
                            value={formData.message}
                            onChange={e => setFormData({ ...formData, message: e.target.value })}
                        ></textarea>
                    </div>

                    <button type="submit" className="w-full bg-msajce-dark text-white py-4 rounded-xl font-black uppercase tracking-widest hover:bg-msajce-mint hover:text-msajce-dark transition-all shadow-lg active:scale-[0.98]">
                        Submit Enquiry
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate('/application-status')}
                        className="w-full text-slate-400 text-xs font-bold hover:text-msajce-dark"
                    >
                        Already submitted? Track your status
                    </button>
                </form>
            </div>
        </div>
    )
}
