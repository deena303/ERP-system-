import { useState, FormEvent } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

import InstitutionalHeader from '../common/InstitutionalHeader'

// ── Image Path ──
const CARD_LOGO = '/img/login-logo.png'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  const validateEmail = (email: string) => {
    return email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    if (!form.email || !form.password) {
      toast.error('Please fill in all fields')
      return
    }

    if (!validateEmail(form.email)) {
      toast.error('Please enter a valid Gmail ID')
      return
    }

    if (form.password.length < 8) {
      toast.error('Password must be at least 8 characters')
      return
    }

    setLoading(true)
    const { error } = await login(form.email.trim(), form.password)
    if (error) {
      toast.error(error)
      setLoading(false)
    } else {
      toast.success('Welcome back!')
      navigate('/dashboard')
    }
  }

  return (
    <div style={styles.page}>
      <InstitutionalHeader />

      {/* ── Main Content ── */}
      <main style={styles.main}>
        <div style={styles.card}>

          {/* ERP Logo Section (Circular) */}
          <div style={styles.cardLogoArea}>
            <div style={styles.logoCircle}>
              <img
                src={CARD_LOGO}
                alt="ERP Logo"
                style={styles.logoImg}
              />
            </div>
          </div>

          <div style={styles.titleGroup}>
            <h1 style={styles.mainTitle}>MSAJCE ERP PORTAL</h1>
            <p style={styles.subTitle}>Attendance & Administration Portal</p>
          </div>

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Gmail ID</label>
              <input
                type="email"
                placeholder="Enter your institutional Gmail ID"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                style={styles.input}
                autoFocus
                autoComplete="email"
              />
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  style={{ ...styles.input, paddingRight: 44 }}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={styles.eyeBtn}
                >
                  {showPass ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{ ...styles.submitBtn, opacity: loading ? 0.75 : 1 }}
            >
              {loading ? '⏳  Authenticating...' : 'Sign In'}
            </button>
          </form>

          <div style={styles.divider}>
            <span style={styles.dividerText}>OR</span>
          </div>

          <button
            type="button"
            onClick={() => navigate('/enquiry')}
            style={styles.admissionBtn}
          >
            New Student? Apply for Admission
          </button>

          <p style={styles.admissionHint}>
            If you are a new applicant, click above to begin the admission process.
          </p>

          <button
            type="button"
            onClick={() => navigate('/application-status')}
            style={styles.statusLink}
          >
            Already Applied? Track Application Status
          </button>

          <p style={styles.cardFooter}>
            MSAJCE Result Portal · Academic Year 2025–26
          </p>
        </div>
      </main>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow:wght@400;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes fadein {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    fontFamily: "'Barlow', sans-serif",
    minHeight: '100vh',
    background: '#F4F6F8',
    display: 'flex',
    flexDirection: 'column',
  },
  main: {
    flex: 1,
    display: 'flex',
    justifyContent: 'center',
    padding: '40px 16px',
    alignItems: 'center',
  },
  card: {
    background: '#fff',
    borderRadius: 20,
    boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
    padding: '40px',
    width: '100%',
    maxWidth: 420,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    border: '1px solid #eef0f2',
    animation: 'fadein 0.6s ease-out',
  },
  cardLogoArea: {
    marginBottom: 20,
  },
  logoCircle: {
    width: 105,
    height: 105,
    borderRadius: '50%',
    overflow: 'hidden',
    border: '3px solid #CFE8DC',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#fff',
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
  },
  logoImg: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
    padding: 2,
  },
  titleGroup: {
    textAlign: 'center',
    marginBottom: 30,
  },
  mainTitle: {
    fontSize: 22,
    fontWeight: 800,
    color: '#0B4F3A',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  subTitle: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: 600,
  },
  form: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: 18,
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: 700,
    color: '#334155',
    marginLeft: 4,
  },
  input: {
    border: '1.5px solid #E2E8F0',
    borderRadius: 12,
    padding: '12px 16px',
    fontSize: 15,
    color: '#1e293b',
    outline: 'none',
    width: '100%',
    background: '#F8FAFC',
    transition: 'all 0.2s ease',
  },
  eyeBtn: {
    position: 'absolute',
    right: 14,
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: 18,
    opacity: 0.6,
  },
  submitBtn: {
    background: '#0B4F3A',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    padding: '14px',
    fontSize: 16,
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'background 0.2s ease',
    marginTop: 8,
    width: '100%',
    boxShadow: '0 4px 12px rgba(11, 79, 58, 0.2)',
  },
  cardFooter: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 24,
    textAlign: 'center',
    fontWeight: 500,
  },
  divider: {
    width: '100%',
    textAlign: 'center',
    borderBottom: '1.5px solid #E2E8F0',
    lineHeight: '0.1em',
    margin: '30px 0 20px',
  },
  dividerText: {
    background: '#fff',
    padding: '0 10px',
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: 700,
  },
  admissionBtn: {
    width: '100%',
    background: 'transparent',
    color: '#0B4F3A',
    border: '2px solid #0B4F3A',
    borderRadius: 12,
    padding: '12px',
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  admissionHint: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 8,
    textAlign: 'center',
  },
  statusLink: {
    marginTop: 20,
    background: 'none',
    border: 'none',
    color: '#0B4F3A',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
    textDecoration: 'underline',
    textUnderlineOffset: '4px',
  },
}
