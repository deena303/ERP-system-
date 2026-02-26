
import { useAuth } from '../../context/AuthContext'
import { useAttendance } from '../../hooks/useAttendance'
import { AttendanceBar } from '../ui/AttendanceBadge'

export default function ProfileSection() {
  const { session } = useAuth()
  const { overallPct } = useAttendance(session?.user.id)
  const user = session?.user

  return (
    <div>
      <div className="page-header">
        <h1><i className="fas fa-user-circle text-[#0E5C43] mr-2" />Student Profile</h1>
        <p>Your institutional profile and account details</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="section-card lg:col-span-1">
          <div className="section-card-body text-center">
            <div className="w-24 h-24 bg-msajce-dark rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <span className="text-white text-4xl font-black">
                {user?.name?.[0]?.toUpperCase() ?? 'S'}
              </span>
            </div>
            <h2 className="text-xl font-black text-msajce-dark mb-1">{user?.name}</h2>
            <p className="text-slate-500 text-sm font-medium mb-3">{user?.reg_no ?? '—'}</p>
            <span className="badge-success">Active Student</span>

            <div className="mt-6 space-y-3 text-sm text-left">
              {[
                { label: 'Department', value: user?.department ?? 'Computer Science & Engineering' },
                { label: 'Role', value: 'Student' },
                { label: 'Academic Year', value: '2025–26' },
                { label: 'Semester', value: 'IV' },
              ].map(item => (
                <div key={item.label} className="flex justify-between py-2 border-b border-slate-50">
                  <span className="text-slate-400 font-medium">{item.label}</span>
                  <span className="text-slate-700 font-semibold">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Academic Info */}
        <div className="lg:col-span-2 space-y-5">
          <div className="section-card">
            <div className="section-card-header">
              <h3>Attendance Overview</h3>
            </div>
            <div className="section-card-body">
              <div className="flex items-center gap-4 mb-4">
                <div className="flex-1">
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-semibold text-slate-600">Overall Attendance</span>
                    <span className="text-sm font-black text-msajce-dark">{overallPct}%</span>
                  </div>
                  <AttendanceBar value={parseFloat(overallPct)} />
                </div>
              </div>
              <div className="bg-msajce-mint/30 rounded-xl p-4 text-sm text-msajce-dark">
                <i className="fas fa-info-circle mr-2" />
                Minimum required attendance is <strong>75%</strong> per subject.
                Students below threshold may be detained from examinations.
              </div>
            </div>
          </div>

          <div className="section-card">
            <div className="section-card-header">
              <h3>Account Details</h3>
            </div>
            <div className="section-card-body space-y-3">
              {[
                { label: 'Username', value: user?.username ?? '—', icon: 'fa-user' },
                { label: 'Register No', value: user?.reg_no ?? '—', icon: 'fa-id-card' },
                { label: 'Role', value: user?.role ?? 'student', icon: 'fa-shield-alt' },
                { label: 'Institution', value: 'Mohamed Sathak A.J College of Engineering', icon: 'fa-university' },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-4 p-3 rounded-xl bg-slate-50">
                  <div className="w-8 h-8 bg-msajce-mint rounded-lg flex items-center justify-center flex-shrink-0">
                    <i className={`fas ${item.icon} text-[#0E5C43] text-sm`} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-medium">{item.label}</p>
                    <p className="text-sm text-slate-800 font-semibold">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
