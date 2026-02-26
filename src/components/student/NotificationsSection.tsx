
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../hooks/useNotifications'
import { format } from 'date-fns'
import EmptyState from '../ui/EmptyState'
import Loader from '../ui/Loader'

export default function NotificationsSection() {
  const { session } = useAuth()
  const { notifications, loading } = useNotifications(session?.role ?? 'student')

  if (loading) return <Loader />

  return (
    <div>
      <div className="page-header">
        <h1><i className="fas fa-bell text-[#0E5C43] mr-2" />Notifications</h1>
        <p>Institutional announcements and alerts</p>
      </div>

      <div className="section-card">
        <div className="section-card-header">
          <h3>All Notifications</h3>
          <span className="badge-info">{notifications.length}</span>
        </div>

        {notifications.length === 0 ? (
          <EmptyState
            icon="fa-envelope-open"
            title="No notifications"
            description="Institutional announcements will appear here"
          />
        ) : (
          <div className="divide-y divide-slate-50">
            {notifications.map(n => (
              <div key={n.id} className="px-6 py-4 hover:bg-slate-50 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 bg-msajce-mint rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
                    <i className="fas fa-bullhorn text-[#0E5C43] text-sm" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-slate-800 text-sm">{n.title}</h4>
                      <span className="text-xs text-slate-400 flex-shrink-0">
                        {format(new Date(n.created_at), 'dd MMM, hh:mm a')}
                      </span>
                    </div>
                    <p className="text-slate-600 text-sm mt-1">{n.message}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
