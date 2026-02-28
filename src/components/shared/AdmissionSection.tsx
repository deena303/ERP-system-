import { useState, useMemo } from 'react'
import { mockDb } from '../../data/mockData'
import { useAuth } from '../../context/AuthContext'
import type { UserRole, AdmissionApplication, AdmissionStatus, Enquiry } from '../../types/database'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const STATUS_COLORS: Record<string, string> = {
    enquiry_pending: 'bg-blue-100 text-blue-700',
    enquiry_approved: 'bg-green-100 text-green-700',
    enquiry_rejected: 'bg-red-100 text-red-700',
    application_submitted: 'bg-indigo-100 text-indigo-700',
    application_approved: 'bg-emerald-100 text-emerald-700',
    application_rejected: 'bg-rose-100 text-rose-700',
    admitted: 'bg-purple-100 text-purple-700'
}

export default function AdmissionSection({ userRole }: { userRole: UserRole }) {
    const { session } = useAuth()
    const [activeTab, setActiveTab] = useState<'enquiries' | 'applications'>('enquiries')
    const [selectedEnquiryId, setSelectedEnquiryId] = useState<string | null>(null)
    const [selectedAppId, setSelectedAppId] = useState<string | null>(null)
    const [searchTerm, setSearchTerm] = useState('')

    const enquiries = useMemo(() => mockDb.admissions.getEnquiries(), [])
    const applications = useMemo(() => mockDb.admissions.getApplications(), [])
    const seatStatus = useMemo(() => mockDb.admissions.getSeatStatus(), [])

    const filteredEnquiries = useMemo(() =>
        enquiries.filter(e =>
            e.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            e.id.toLowerCase().includes(searchTerm.toLowerCase())
        ), [enquiries, searchTerm])

    const filteredApps = useMemo(() =>
        applications.filter(a =>
            a.applicant_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            a.id.toLowerCase().includes(searchTerm.toLowerCase())
        ), [applications, searchTerm])

    const selectedEnq = enquiries.find(e => e.id === selectedEnquiryId)
    const selectedApp = applications.find(a => a.id === selectedAppId)

    const handleApproveEnquiry = (id: string) => {
        mockDb.admissions.updateEnquiryStatus(id, 'approved', session?.user?.id || 'admin')
        toast.success('Enquiry approved!')
        setSelectedEnquiryId(null)
    }

    const handleRejectEnquiry = (id: string) => {
        const reason = prompt('Enter rejection reason:')
        if (reason) {
            mockDb.admissions.updateEnquiryStatus(id, 'rejected', session?.user?.id || 'admin', reason)
            toast.error('Enquiry rejected')
            setSelectedEnquiryId(null)
        }
    }

    const handleApproveApp = (id: string) => {
        mockDb.admissions.updateApplicationStatus(id, 'application_approved', session?.user?.id || 'admin')
        toast.success('Application approved!')
    }

    const handleEnroll = (appId: string) => {
        const student = mockDb.admissions.enrollStudent(appId, session?.user?.id || 'admin')
        if (student) {
            toast.success(`Student enrolled! Reg No: ${student.reg_no}`)
            setSelectedAppId(null)
        }
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="page-header flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Admission Management</h1>
                    <p className="text-slate-500">Manage pipeline from Enquiry to Enrollment</p>
                </div>
                <div className="flex bg-slate-100 p-1 rounded-xl">
                    <button
                        onClick={() => setActiveTab('enquiries')}
                        className={clsx("px-4 py-2 rounded-lg text-xs font-bold transition-all", activeTab === 'enquiries' ? "bg-white text-msajce-dark shadow-sm" : "text-slate-500")}
                    >Enquiries</button>
                    <button
                        onClick={() => setActiveTab('applications')}
                        className={clsx("px-4 py-2 rounded-lg text-xs font-bold transition-all", activeTab === 'applications' ? "bg-white text-msajce-dark shadow-sm" : "text-slate-500")}
                    >Applications</button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="lg:col-span-1 space-y-6">
                    <div className="erp-card p-4">
                        <label className="erp-label !text-[10px]">Search</label>
                        <input
                            type="text"
                            className="erp-input w-full"
                            placeholder="Name or ID..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="erp-card p-6">
                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Seat Status</h3>
                        <div className="space-y-4">
                            {seatStatus.map(s => (
                                <div key={s.department}>
                                    <div className="flex justify-between text-[11px] mb-1 font-bold">
                                        <span>{s.department}</span>
                                        <span>{s.filled_seats}/{s.total_seats}</span>
                                    </div>
                                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-msajce-mint rounded-full" style={{ width: `${(s.filled_seats / s.total_seats) * 100}%` }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-3 space-y-6">
                    {activeTab === 'enquiries' ? (
                        <div className="erp-card overflow-hidden">
                            <table className="erp-table">
                                <thead>
                                    <tr>
                                        <th>Enquiry ID</th>
                                        <th>Candidate</th>
                                        <th>Department</th>
                                        <th>HSC %</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredEnquiries.map(enq => (
                                        <tr key={enq.id} className="cursor-pointer hover:bg-slate-50" onClick={() => setSelectedEnquiryId(enq.id)}>
                                            <td className="font-mono text-xs">{enq.id}</td>
                                            <td className="font-bold">{enq.full_name}</td>
                                            <td>{enq.department_interested}</td>
                                            <td className="font-bold text-msajce-dark">{enq.hsc_percentage}%</td>
                                            <td>
                                                <span className={clsx("px-2 py-0.5 rounded-full text-[10px] font-bold uppercase", STATUS_COLORS[`enquiry_${enq.status}`])}>
                                                    {enq.status}
                                                </span>
                                            </td>
                                            <td>
                                                {enq.status === 'pending' && (
                                                    <div className="flex gap-2">
                                                        <button onClick={(e) => { e.stopPropagation(); handleApproveEnquiry(enq.id); }} className="p-1.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100"><i className="fas fa-check text-xs"></i></button>
                                                        <button onClick={(e) => { e.stopPropagation(); handleRejectEnquiry(enq.id); }} className="p-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"><i className="fas fa-times text-xs"></i></button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="erp-card overflow-hidden">
                            <table className="erp-table">
                                <thead>
                                    <tr>
                                        <th>App Number</th>
                                        <th>Applicant</th>
                                        <th>Department</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredApps.map(app => (
                                        <tr key={app.id} className="cursor-pointer hover:bg-slate-50" onClick={() => setSelectedAppId(app.id)}>
                                            <td className="font-mono text-xs">{app.id}</td>
                                            <td className="font-bold">{app.applicant_name}</td>
                                            <td>{app.department_selected}</td>
                                            <td>
                                                <span className={clsx("px-2 py-0.5 rounded-full text-[10px] font-bold uppercase", STATUS_COLORS[app.status])}>
                                                    {app.status.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td>
                                                {app.status === 'application_submitted' && (
                                                    <button onClick={(e) => { e.stopPropagation(); handleApproveApp(app.id); }} className="erp-btn-primary py-1 px-3 text-[10px]">Verify</button>
                                                )}
                                                {app.status === 'application_approved' && (
                                                    <button onClick={(e) => { e.stopPropagation(); handleEnroll(app.id); }} className="bg-purple-600 text-white py-1 px-3 rounded-lg text-[10px] font-bold">Enroll</button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Side Panel for Details */}
                    {(selectedEnq || selectedApp) && (
                        <div className="erp-card p-6 border-2 border-msajce-mint animate-in slide-in-from-right-4">
                            <div className="flex justify-between items-start mb-6">
                                <h3 className="text-lg font-bold">Details: {selectedEnq?.full_name || selectedApp?.applicant_name}</h3>
                                <button onClick={() => { setSelectedEnquiryId(null); setSelectedAppId(null); }} className="text-slate-400 hover:text-slate-600"><i className="fas fa-times"></i></button>
                            </div>

                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase">Contact Info</p>
                                        <p className="text-sm font-medium">{selectedEnq?.email || selectedApp?.email}</p>
                                        <p className="text-sm font-medium">{selectedEnq?.mobile || selectedApp?.mobile}</p>
                                    </div>
                                    {selectedApp && (
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase">Parent Details</p>
                                            <p className="text-sm font-medium">{selectedApp.parent_name} ({selectedApp.parent_mobile})</p>
                                        </div>
                                    )}
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase">Academic Info</p>
                                        <p className="text-sm font-medium">HSC: {selectedEnq?.hsc_percentage || selectedApp?.twelfth_mark}%</p>
                                        {selectedApp && <p className="text-sm font-medium">SSLC: {selectedApp.tenth_mark}</p>}
                                    </div>
                                    {selectedApp && (
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase">Documents</p>
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                {Object.entries(selectedApp.documents_uploaded).map(([key, val]) => (
                                                    <div key={key} className="p-1 px-2 bg-slate-100 rounded text-[10px] font-bold text-slate-600 flex items-center gap-1">
                                                        <i className="fas fa-file-pdf text-red-500"></i> {key.replace('_', ' ')}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
