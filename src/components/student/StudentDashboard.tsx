
import { StatCard, StatsGrid } from '../ui/StatCard'
import { AttendanceBar } from '../ui/AttendanceBadge'
import { useAuth } from '../../context/AuthContext'
import { useAttendance } from '../../hooks/useAttendance'
import Loader from '../ui/Loader'

export default function StudentDashboard({ onNavigate }: { onNavigate: (s: string) => void }) {
  const { session } = useAuth()
  const { data, loading, totals, overallPct } = useAttendance(session?.user.id)

  if (loading) return <Loader />

  const pct = parseFloat(overallPct)

  return (
    <div>
      {/* Welcome */}
      <div className="page-header">
        <h1>Welcome back, <span className="text-amber-600">{session?.user.name}</span> 👋</h1>
        <p>Academic Year 2025–26 | Semester IV | {session?.user.department ?? 'CSE'}</p>
      </div>

      {/* Stats */}
      <StatsGrid cols={3}>
        <StatCard
          icon="fa-calendar-alt"
          label="Total Working Hours"
          value={totals.working}
          iconBg="bg-slate-100"
          iconColor="text-slate-600"
        />
        <StatCard
          icon="fa-user-check"
          label="Hours Present"
          value={totals.present}
          iconBg="bg-msajce-mint/30"
          iconColor="text-[#0E5C43]"
        />
        <StatCard
          icon="fa-id-badge"
          label="On-Duty (OD) Hours"
          value={totals.od}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
        />
      </StatsGrid>

      {/* Overall Attendance Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        <div className="erp-card p-6 lg:col-span-1">
          <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-4">Overall Attendance</h3>
          <div className="flex items-center justify-center mb-4">
            <div className={`w-36 h-36 rounded-full flex flex-col items-center justify-center border-8 ${pct >= 85 ? 'border-msajce-mint' : pct >= 75 ? 'border-amber-400' : 'border-red-400'}`}>
              <span className={`text-4xl font-black ${pct >= 85 ? 'text-[#0E5C43]' : pct >= 75 ? 'text-amber-600' : 'text-red-500'}`}>{overallPct}%</span>
              <span className="text-xs text-slate-500 font-medium">Cumulative</span>
            </div>
          </div>
          <div className={`text-center text-sm font-semibold px-4 py-2 rounded-xl ${pct >= 85 ? 'bg-msajce-mint/30 text-msajce-dark' : pct >= 75 ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-600'}`}>
            {pct >= 85 ? '✓ Good Standing' : pct >= 75 ? '⚠ Borderline – Attend More' : '✗ Critical – Immediate Action'}
          </div>
          <div className="mt-4 space-y-2 text-sm text-slate-600">
            <div className="flex justify-between"><span>Required</span><span className="font-bold text-msajce-dark">75%</span></div>
            <div className="flex justify-between"><span>Your Status</span><span className="font-bold">{overallPct}%</span></div>
            {pct < 75 && (
              <div className="flex justify-between text-red-500 font-semibold">
                <span>Shortage</span>
                <span>{(75 - pct).toFixed(1)}%</span>
              </div>
            )}
          </div>
        </div>

        {/* Subject Quick View */}
        <div className="erp-card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide">Subject-wise Status</h3>
            <button onClick={() => onNavigate('attendance')} className="text-msajce-dark text-xs font-semibold hover:underline">
              View All →
            </button>
          </div>
          <div className="space-y-4">
            {data.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-8">No attendance records yet</p>
            ) : (
              data.slice(0, 5).map((row) => {
                const subPct = row.total_count > 0
                  ? ((row.present_count + row.od_count) / row.total_count) * 100
                  : 0
                return (
                  <div key={row.subject_id}>
                    <div className="flex items-center justify-between mb-1">
                      <div>
                        <span className="text-xs font-bold text-msajce-dark mr-2">{row.subject_code}</span>
                        <span className="text-sm text-slate-700 font-medium">{row.subject_name}</span>
                      </div>
                      <span className="text-xs font-bold text-slate-500">{row.present_count}/{row.total_count} hrs</span>
                    </div>
                    <AttendanceBar value={subPct} />
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'View Attendance', icon: 'fa-table', section: 'attendance', color: 'bg-msajce-mint/30 hover:bg-msajce-mint text-msajce-dark' },
          { label: 'Apply OD', icon: 'fa-file-alt', section: 'odSection', color: 'bg-blue-50 hover:bg-blue-100 text-blue-800' },
          { label: 'Notifications', icon: 'fa-bell', section: 'notifications', color: 'bg-amber-50 hover:bg-amber-100 text-amber-800' },
          { label: 'My Profile', icon: 'fa-user-circle', section: 'profile', color: 'bg-purple-50 hover:bg-purple-100 text-purple-800' },
        ].map(a => (
          <button
            key={a.section}
            onClick={() => onNavigate(a.section)}
            className={`erp-card p-4 text-center cursor-pointer border-none ${a.color} transition-colors`}
          >
            <i className={`fas ${a.icon} text-2xl mb-2 block`} />
            <span className="text-sm font-semibold">{a.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
