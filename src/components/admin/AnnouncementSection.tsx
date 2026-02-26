import { useState } from 'react'
import { mockDb } from '../../data/mockData'
import { useAuth } from '../../context/AuthContext'
import { toast } from 'react-hot-toast'
import type { UserRole } from '../../types/database'

export default function AnnouncementSection() {
    const { session } = useAuth()
    const [title, setTitle] = useState('')
    const [message, setMessage] = useState('')
    const [targetRoles, setTargetRoles] = useState<UserRole[]>([])

    const roles: { label: string, value: UserRole }[] = [
        { label: 'All Students', value: 'student' },
        { label: 'Faculty', value: 'faculty' },
        { label: 'HODs', value: 'hod' },
    ]

    const handlePost = (e: React.FormEvent) => {
        e.preventDefault()
        if (!session?.user?.id) return

        if (!title || !message || targetRoles.length === 0) {
            toast.error('All fields and at least one target role are required')
            return
        }

        mockDb.announcements.post({ title, message, target_roles: targetRoles }, session.user.id)
        toast.success('Announcement posted and notifications sent!')

        setTitle('')
        setMessage('')
        setTargetRoles([])
    }

    const toggleRole = (role: UserRole) => {
        if (targetRoles.includes(role)) {
            setTargetRoles(targetRoles.filter(r => r !== role))
        } else {
            setTargetRoles([...targetRoles, role])
        }
    }

    return (
        <div className="space-y-6">
            <div className="page-header">
                <h1>Post Announcement</h1>
                <p>Broadcast messages and notifications to students and staff</p>
            </div>

            <div className="erp-card p-6 max-w-3xl mx-auto">
                <form onSubmit={handlePost} className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Announcement Title</label>
                        <input
                            type="text"
                            className="erp-input w-full p-3 font-semibold"
                            placeholder="Brief title for the notification"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Message Content</label>
                        <textarea
                            className="erp-input w-full h-40 resize-none p-4"
                            placeholder="Write your detailed announcement here..."
                            value={message}
                            onChange={e => setMessage(e.target.value)}
                            required
                        ></textarea>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-3 text-msajce-dark uppercase tracking-wider">Target Audience</label>
                        <div className="flex flex-wrap gap-3">
                            {roles.map(role => (
                                <button
                                    key={role.value}
                                    type="button"
                                    onClick={() => toggleRole(role.value)}
                                    className={`px-6 py-2 rounded-full border-2 transition-all duration-200 font-bold ${targetRoles.includes(role.value)
                                            ? 'bg-msajce-primary border-msajce-primary text-white shadow-lg scale-105'
                                            : 'bg-white border-slate-200 text-slate-500 hover:border-msajce-mint hover:text-msajce-primary'
                                        }`}
                                >
                                    {role.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex justify-end">
                        <button type="submit" className="erp-btn-primary px-10 py-3 text-lg">
                            <i className="fas fa-bullhorn mr-2"></i> Post Broadcast
                        </button>
                    </div>
                </form>
            </div>

            <div className="max-w-3xl mx-auto mt-10">
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Recent Announcements</h3>
                <div className="space-y-4">
                    {mockDb.announcements.getAll().length === 0 ? (
                        <p className="text-slate-400 text-center py-10 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">No announcements posted yet.</p>
                    ) : (
                        mockDb.announcements.getAll().map(ann => (
                            <div key={ann.id} className="erp-card p-5 bg-emerald-50/50 border-emerald-100">
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-bold text-msajce-dark">{ann.title}</h4>
                                    <span className="text-[10px] text-slate-400 font-mono">{ann.created_at.split('T')[0]}</span>
                                </div>
                                <p className="text-sm text-slate-600 line-clamp-2 mb-3">{ann.message}</p>
                                <div className="flex gap-2">
                                    {ann.target_roles.map(r => (
                                        <span key={r} className="px-2 py-0.5 bg-white border border-emerald-200 text-[10px] rounded-md font-bold text-msajce-primary uppercase">
                                            {r}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    )
}
