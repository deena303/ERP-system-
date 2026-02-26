
import clsx from 'clsx'

interface AttendanceBadgeProps {
  percentage: number | string
}

export function AttendanceBadge({ percentage }: AttendanceBadgeProps) {
  const pct = typeof percentage === 'string' ? parseFloat(percentage) : percentage

  if (pct >= 85) return <span className="badge-success">{pct}%</span>
  if (pct >= 75) return <span className="badge-warning">{pct}%</span>
  return <span className="badge-danger">{pct}%</span>
}

export function StatusBadge({ pct }: { pct: number }) {
  if (pct >= 85) return <span className="badge-success">Good</span>
  if (pct >= 75) return <span className="badge-warning">Low</span>
  return <span className="badge-danger">Critical</span>
}

interface AttendanceBarProps {
  value: number
  max?: number
  showLabel?: boolean
}

export function AttendanceBar({ value, max = 100, showLabel = true }: AttendanceBarProps) {
  const pct = Math.min((value / max) * 100, 100)
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
        <div
          className={clsx(
            'h-full rounded-full transition-all duration-700',
            pct >= 85 ? 'bg-msajce-dark' : pct >= 75 ? 'bg-amber-400' : 'bg-red-400'
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <span className={clsx(
          'text-xs font-bold w-12 text-right',
          pct >= 85 ? 'text-msajce-dark' : pct >= 75 ? 'text-amber-600' : 'text-red-500'
        )}>
          {value.toFixed(1)}%
        </span>
      )}
    </div>
  )
}

export function OdStatusBadge({ status }: { status: string }) {
  if (status === 'approved') return <span className="badge-success">Approved</span>
  if (status === 'rejected') return <span className="badge-danger">Rejected</span>
  return <span className="badge-warning">Pending</span>
}
