import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { mockDb } from '../data/mockData'
import toast from 'react-hot-toast'
import type { Enquiry } from '../types/database'

export default function AdmissionApplication() {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const enquiryId = searchParams.get('enquiryId')

    const [loading, setLoading] = useState(true)
    const [enquiry, setEnquiry] = useState<any>(null)

    const [formData, setFormData] = useState({
        dob: '',
        gender: 'male',
        parent_name: '',
        parent_mobile: '',
        address: '',
        tenth_mark: '',
        twelfth_mark: '',
        community: 'General',
        department_selected: ''
    })

    useEffect(() => {
        if (!enquiryId) {
            toast.error('Invalid request. Please track your enquiry first.')
            navigate('/application-status')
            return
        }

        const res = mockDb.admissions.getStatus(enquiryId)
        if (res && res.status === 'enquiry_approved' && res.stage === 'enquiry') {
            const enqData = res.data as Enquiry
            setEnquiry(enqData)
            setFormData(prev => ({ ...prev, department_selected: enqData.department_interested }))
            setLoading(false)
        } else {
            toast.error('Application access restricted. Please check your status.')
            navigate('/application-status')
        }
    }, [enquiryId, navigate])

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        const appId = mockDb.admissions.submitApplication({
            ...formData,
            enquiry_id: enquiryId!,
            applicant_name: enquiry.full_name,
            email: enquiry.email,
            mobile: enquiry.mobile,
            tenth_mark: Number(formData.tenth_mark),
            twelfth_mark: Number(formData.twelfth_mark),
            documents_uploaded: {
                tenth_marksheet: '10th_Auto.pdf',
                twelfth_marksheet: '12th_Auto.pdf',
                community_cert: 'Comm_Auto.pdf',
                transfer_cert: 'TC_Auto.pdf',
                passport_photo: 'Photo_Auto.jpg'
            }
        } as any)

        toast.success(`Application submitted! Number: ${appId}`, { duration: 6000 })
        navigate('/application-status')
    }

    if (loading) return null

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
                        ADMISSION <span className="text-msajce-mint">APPLICATION</span>
                    </h1>
                    <div className="h-1.5 w-24 bg-msajce-mint mt-4 rounded-full"></div>
                    <p className="text-slate-500 mt-4 font-bold text-sm md:text-base">Hello {enquiry.full_name}, start your journey with MSAJCE.</p>
                </div>
            </header>

            <div className="w-full max-w-4xl">
                <form onSubmit={handleSubmit} className="erp-card p-10 space-y-10 shadow-2xl border-none">
                    <section>
                        <h3 className="section-title text-msajce-dark border-b-2 border-msajce-mint pb-2 mb-6">Personal Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div>
                                <label className="erp-label">Date of Birth</label>
                                <input required type="date" className="erp-input w-full" value={formData.dob} onChange={e => setFormData({ ...formData, dob: e.target.value })} />
                            </div>
                            <div>
                                <label className="erp-label">Gender</label>
                                <select className="erp-input w-full" value={formData.gender} onChange={e => setFormData({ ...formData, gender: e.target.value as any })}>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                            <div>
                                <label className="erp-label">Community</label>
                                <select className="erp-input w-full" value={formData.community} onChange={e => setFormData({ ...formData, community: e.target.value })}>
                                    <option>General</option>
                                    <option>BC</option>
                                    <option>MBC</option>
                                    <option>SC/ST</option>
                                </select>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h3 className="section-title text-msajce-dark border-b-2 border-msajce-mint pb-2 mb-6">Parental & Contact Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="erp-label">Father/Guardian Name</label>
                                <input required type="text" className="erp-input w-full" value={formData.parent_name} onChange={e => setFormData({ ...formData, parent_name: e.target.value })} />
                            </div>
                            <div>
                                <label className="erp-label">Parent Mobile Number</label>
                                <input required type="tel" className="erp-input w-full" value={formData.parent_mobile} onChange={e => setFormData({ ...formData, parent_mobile: e.target.value })} />
                            </div>
                            <div className="md:col-span-2">
                                <label className="erp-label">Permanent Address</label>
                                <textarea required rows={2} className="erp-input w-full" value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })}></textarea>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h3 className="section-title text-msajce-dark border-b-2 border-msajce-mint pb-2 mb-6">Academic History</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="erp-label">10th Total Marks (out of 500)</label>
                                <input required type="number" className="erp-input w-full" value={formData.tenth_mark} onChange={e => setFormData({ ...formData, tenth_mark: e.target.value })} />
                            </div>
                            <div>
                                <label className="erp-label">12th Total Marks (out of 600)</label>
                                <input required type="number" className="erp-input w-full" value={formData.twelfth_mark} onChange={e => setFormData({ ...formData, twelfth_mark: e.target.value })} />
                            </div>
                        </div>
                    </section>

                    <section>
                        <h3 className="section-title text-msajce-dark border-b-2 border-msajce-mint pb-2 mb-6">Course Preference</h3>
                        <div>
                            <label className="erp-label">Department</label>
                            <select
                                required
                                className="erp-input w-full bg-slate-50"
                                value={formData.department_selected}
                                onChange={e => setFormData({ ...formData, department_selected: e.target.value })}
                            >
                                <option value="Computer Science">Computer Science</option>
                                <option value="Electronics">Electronics</option>
                                <option value="Mechanical">Mechanical</option>
                                <option value="Information Technology">Information Technology</option>
                            </select>
                        </div>
                    </section>

                    <button type="submit" className="w-full bg-msajce-dark text-white py-5 rounded-2xl font-black uppercase tracking-widest text-lg shadow-xl hover:bg-msajce-mint hover:text-msajce-dark transition-all transform hover:scale-[1.01] active:scale-[0.99]">
                        Submit Application & Upload Documents
                    </button>
                </form>
            </div>
        </div>
    )
}
