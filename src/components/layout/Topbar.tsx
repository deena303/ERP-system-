import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import { format } from 'date-fns'
import type { UserRole } from '../../types/database'

const PORTAL_LABELS: Record<UserRole, string> = {
  student: 'STUDENT PORTAL',
  faculty: 'FACULTY PORTAL',
  hod: 'HOD PORTAL',
  'junior-admin': 'JUNIOR ADMIN',
  'executive-admin': 'EXECUTIVE ADMIN',
  'super-admin': 'SUPER ADMIN',
  'parent': 'PARENT PORTAL',
}

// Roles where the notification bell is hidden per FRS
const HIDE_NOTIFICATIONS: UserRole[] = ['junior-admin', 'executive-admin']

export default function Topbar() {
  const { session, logout, startImpersonation } = useAuth()
  const { notifications, unreadCount, markAsRead } = useNotifications()
  const [showNotifs, setShowNotifs] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const role = session?.role ?? 'student'

  const showNotificationBell = !HIDE_NOTIFICATIONS.includes(role)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setShowNotifs(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const portalLabel = PORTAL_LABELS[role] ?? 'ERP PORTAL'

  return (
    <header className="bg-gradient-to-r from-[#0E5C43] to-[#0B4F3A] text-white h-14 px-6 flex items-center justify-between z-40 flex-shrink-0" style={{ boxShadow: '0 2px 8px rgba(11, 79, 58, 0.3)' }}>
      {/* Left: Portal Title */}
      <div className="flex items-center gap-3">
        <div className="w-1 h-8 bg-msajce-mint rounded-full" />
        <span className="text-base font-bold tracking-widest uppercase">{portalLabel}</span>
      </div>

      {/* Right */}
      <div className="flex items-center gap-5">
        {/* Date */}
        <span className="text-msajce-mint text-xs font-medium hidden md:block">
          {format(new Date(), 'EEE, dd MMM yyyy')}
        </span>

        {/* Notifications — hidden for junior-admin and executive-admin */}
        {showNotificationBell && (
          <div className="relative" ref={ref}>
            <button
              onClick={() => { setShowNotifs(!showNotifs); markAsRead() }}
              className="relative p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {unreadCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] bg-msajce-red text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1 border-2 border-msajce-dark" style={{ boxShadow: '0 0 8px rgba(229, 57, 53, 0.5)' }}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {showNotifs && (
              <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 overflow-hidden text-slate-800">
                <div className="px-4 py-3 bg-msajce-dark text-white flex items-center justify-between">
                  <h4 className="font-bold text-sm">Notifications</h4>
                  <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">{notifications.length}</span>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-50">
                  {notifications.length === 0 ? (
                    <div className="py-10 text-center text-slate-400">
                      <p className="text-sm">No notifications</p>
                    </div>
                  ) : (
                    notifications.slice(0, 8).map((n) => (
                      <div key={n.id} className="px-4 py-3 hover:bg-msajce-mint/30 cursor-pointer transition-colors">
                        <p className="font-semibold text-sm text-msajce-dark">{n.title}</p>
                        <p className="text-slate-500 text-xs mt-0.5 line-clamp-2">{n.message}</p>
                        <p className="text-slate-400 text-[10px] mt-1">{format(new Date(n.created_at), 'dd MMM, hh:mm a')}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Portal Switch Dropdown */}
        {session?.role === 'super-admin' && (
          <div className="relative group hidden sm:block">
            <button className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg text-sm font-bold transition-colors">
              <i className="fas fa-exchange-alt"></i> Switch Portal
            </button>
            <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 hidden group-hover:block overflow-hidden">
              {[
                { label: 'Student Portal', role: 'student' },
                { label: 'Faculty Portal', role: 'faculty' },
                { label: 'HOD Portal', role: 'hod' },
                { label: 'VP Portal', role: 'junior-admin' },
                { label: 'Principal Portal', role: 'executive-admin' }
              ].map(opt => (
                <button
                  key={opt.role}
                  onClick={() => startImpersonation(opt.role as UserRole)}
                  className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-msajce-mint hover:text-msajce-dark font-bold"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* User Info */}
        <div className="flex items-center gap-3 border-l border-white/20 pl-5 bg-msajce-mint/10 py-1.5 px-3 rounded-full">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold leading-tight">{session?.user.name}</p>
            <p className="text-[10px] text-msajce-mint font-semibold uppercase tracking-wider">{PORTAL_LABELS[role]}</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-msajce-mint flex items-center justify-center border-2 border-white/30 flex-shrink-0">
            <span className="text-msajce-dark text-xs font-black uppercase">{session?.user.name?.[0]}</span>
          </div>
          <button
            onClick={logout}
            className="p-2 hover:bg-red-500/20 text-msajce-mint hover:text-red-300 rounded-lg transition-all"
            title="Logout"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  )
}
