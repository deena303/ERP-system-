
import { useAuth } from '../../context/AuthContext'
import { useAttendance } from '../../hooks/useAttendance'
import { StatusBadge, AttendanceBar } from '../ui/AttendanceBadge'
import Loader from '../ui/Loader'
import EmptyState from '../ui/EmptyState'

export default function AttendanceSection() {
  const { session } = useAuth()
  const { data, loading, totals, overallPct } = useAttendance(session?.user.id)

  if (loading) return <Loader text="Loading attendance data..." />

  return (
    <div>
      <div className="page-header">
        <h1><i className="fas fa-user-check text-[#0E5C43] mr-2" />Subject-wise Attendance</h1>
        <p>Academic Year 2025–26 · Semester IV</p>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Working Hours', value: totals.working, icon: 'fa-calendar', color: 'text-slate-600' },
          { label: 'Present Hours', value: totals.present, icon: 'fa-check-circle', color: 'text-[#0E5C43]' },
          { label: 'OD Hours', value: totals.od, icon: 'fa-id-badge', color: 'text-blue-600' },
          { label: 'Overall %', value: `${overallPct}%`, icon: 'fa-percentage', color: parseFloat(overallPct) >= 75 ? 'text-[#0E5C43]' : 'text-red-500' },
        ].map(s => (
          <div key={s.label} className="erp-card p-5 text-center">
            <i className={`fas ${s.icon} text-xl ${s.color} mb-2 block`} />
            <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
            <p className="text-xs text-slate-500 font-medium mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="section-card">
        <div className="section-card-header">
          <h3><i className="fas fa-table mr-2" />Detailed Attendance</h3>
          <span className={`text-sm font-bold px-3 py-1 rounded-full ${parseFloat(overallPct) >= 75 ? 'badge-success' : 'badge-danger'}`}>
            Overall: {overallPct}%
          </span>
        </div>

        {data.length === 0 ? (
          <EmptyState
            icon="fa-calendar-times"
            title="No attendance records yet"
            description="Your attendance will appear here once faculty begins marking."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Subject Code</th>
                  <th>Subject Name</th>
                  <th>Working Hrs</th>
                  <th>Present Hrs</th>
                  <th>OD Hrs</th>
                  <th>Attendance</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.map(row => {
                  const pct = row.total_count > 0
                    ? ((row.present_count + row.od_count) / row.total_count) * 100
                    : 0
                  return (
                    <tr key={row.subject_id}>
                      <td><span className="font-mono font-bold text-msajce-dark">{row.subject_code}</span></td>
                      <td className="font-medium text-slate-800">{row.subject_name}</td>
                      <td className="font-semibold">{row.total_count}</td>
                      <td className="font-semibold text-msajce-dark">{row.present_count}</td>
                      <td className="font-semibold text-blue-600">{row.od_count}</td>
                      <td className="min-w-[160px]">
                        <AttendanceBar value={pct} />
                      </td>
                      <td><StatusBadge pct={pct} /></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Alert if low attendance */}
      {parseFloat(overallPct) < 75 && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex gap-4 items-start">
          <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <i className="fas fa-exclamation-triangle text-red-500" />
          </div>
          <div>
            <h4 className="font-bold text-red-800 mb-1">Attendance Below Minimum Requirement</h4>
            <p className="text-red-600 text-sm">
              Your overall attendance is <strong>{overallPct}%</strong>, which is below the required 75%.
              You need to attend more classes or apply for OD where applicable. Please contact your faculty advisor.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
