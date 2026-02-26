import { useAuth } from '../../context/AuthContext'

export default function StudentInfoSection() {
    const { session } = useAuth()
    const user = session?.user

    return (
        <div>
            <div className="page-header">
                <h1>Student Information</h1>
                <p>Your personal and academic details</p>
            </div>
            <div className="erp-card p-8 max-w-2xl">
                <div className="flex items-center gap-6 mb-8">
                    <div className="w-20 h-20 bg-msajce-dark rounded-2xl flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-3xl font-black">{user?.name?.[0]}</span>
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-msajce-dark">{user?.name}</h2>
                        <p className="text-slate-500 font-medium">{user?.reg_no}</p>
                    </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {[
                        { label: 'Full Name', value: user?.name, icon: 'fa-user' },
                        { label: 'Register Number', value: user?.reg_no, icon: 'fa-id-badge' },
                        { label: 'Department', value: user?.department, icon: 'fa-building' },
                        { label: 'Year', value: user?.year ? `Year ${user.year}` : '—', icon: 'fa-graduation-cap' },
                        { label: 'Section', value: user?.section ?? '—', icon: 'fa-layer-group' },
                        { label: 'Mobile Number', value: user?.mobile ?? '—', icon: 'fa-phone' },
                        { label: 'Parent Mobile', value: user?.parent_mobile ?? '—', icon: 'fa-phone-alt' },
                        { label: 'Academic Status', value: 'Active', icon: 'fa-check-circle' },
                    ].map((item, i) => (
                        <div key={i} className="flex items-start gap-3 p-4 bg-msajce-grey rounded-xl">
                            <div className="w-10 h-10 bg-msajce-mint/30 rounded-lg flex items-center justify-center flex-shrink-0">
                                <i className={`fas ${item.icon} text-msajce-dark text-sm`} />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">{item.label}</p>
                                <p className="text-sm font-bold text-slate-800 mt-0.5">{item.value ?? '—'}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
