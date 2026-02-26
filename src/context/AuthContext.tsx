import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { mockDb } from '../data/mockData'
import type { User, UserRole } from '../types/database'

interface AuthSession {
  user: User
  role: UserRole
}

interface AuthContextType {
  session: AuthSession | null
  loading: boolean
  login: (username: string, password: string) => Promise<{ error?: string }>
  logout: () => Promise<void>
  // ── Impersonation ──
  impersonatingRole: UserRole | null
  startImpersonation: (role: UserRole) => void
  stopImpersonation: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null)
  const [loading, setLoading] = useState(true)
  const [impersonatingRole, setImpersonatingRole] = useState<UserRole | null>(null)

  useEffect(() => {
    const stored = sessionStorage.getItem('erp_session')
    if (stored) {
      try {
        setSession(JSON.parse(stored))
      } catch {
        sessionStorage.removeItem('erp_session')
      }
    }
    setLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<{ error?: string }> => {
    setLoading(true)
    try {
      const user = mockDb.users.findByEmail(email);

      if (!user || password !== 'admin123') {
        return { error: 'Invalid email or password' }
      }

      const authSession: AuthSession = {
        user: user,
        role: user.role,
      }

      sessionStorage.setItem('erp_session', JSON.stringify(authSession))
      setSession(authSession)

      // Audit log
      mockDb.audit.log('user_login', user.id, `${user.name} (${user.role}) logged in`)

      return {}
    } catch {
      return { error: 'An unexpected error occurred' }
    } finally {
      setLoading(false)
    }
  }

  const logout = async () => {
    if (session) {
      mockDb.audit.log('user_logout', session.user.id, `${session.user.name} logged out`)
    }
    sessionStorage.removeItem('erp_session')
    setSession(null)
    setImpersonatingRole(null)
  }

  const startImpersonation = (role: UserRole) => {
    if (session?.role !== 'super-admin') return
    mockDb.audit.log(
      'impersonation_start',
      session.user.id,
      `Super Admin ${session.user.name} started viewing as ${role}`
    )
    setImpersonatingRole(role)
  }

  const stopImpersonation = () => {
    if (session && impersonatingRole) {
      mockDb.audit.log(
        'impersonation_end',
        session.user.id,
        `Super Admin ${session.user.name} stopped viewing as ${impersonatingRole}`
      )
    }
    setImpersonatingRole(null)
  }

  return (
    <AuthContext.Provider value={{ session, loading, login, logout, impersonatingRole, startImpersonation, stopImpersonation }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
