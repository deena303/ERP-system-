import { ReactNode } from 'react'
import clsx from 'clsx'

interface StatCardProps {
  icon: string
  label: string
  value: string | number
  iconBg?: string
  iconColor?: string
  trend?: { value: number; label: string }
}

export function StatCard({ icon, label, value, iconBg = 'bg-msajce-mint', iconColor = 'text-msajce-dark', trend }: StatCardProps) {
  return (
    <div className="stat-card group">
      <div className={clsx('stat-icon-wrap', iconBg)}>
        <i className={clsx(`fas ${icon}`, iconColor)} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-slate-500 text-sm font-medium">{label}</p>
        <h2 className="text-3xl font-black text-msajce-dark leading-tight mt-0.5">{value}</h2>
        {trend && (
          <p className={clsx('text-xs font-semibold mt-1', trend.value >= 0 ? 'text-msajce-dark' : 'text-red-500')}>
            <i className={`fas ${trend.value >= 0 ? 'fa-arrow-up' : 'fa-arrow-down'} mr-1`} />
            {Math.abs(trend.value)}% {trend.label}
          </p>
        )}
      </div>
    </div>
  )
}

interface StatsGridProps {
  children: ReactNode
  cols?: 2 | 3 | 4
}

export function StatsGrid({ children, cols = 3 }: StatsGridProps) {
  return (
    <div className={clsx(
      'grid gap-5 mb-6',
      cols === 2 && 'grid-cols-1 sm:grid-cols-2',
      cols === 3 && 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
      cols === 4 && 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
    )}>
      {children}
    </div>
  )
}
