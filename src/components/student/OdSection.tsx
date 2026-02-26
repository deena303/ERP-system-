import { useState, useRef } from 'react'
import { useAuth } from '../../context/AuthContext'

const MAX_BULK = 11

interface BulkStudent {
  name: string
  regNo: string
  dept: string
  year: string
}

const emptyStudent = (): BulkStudent => ({ name: '', regNo: '', dept: 'Computer Science', year: '3' })

// ── Single OD ──────────────────────────────────────────────────────────────
function SingleODForm() {
  const { session } = useAuth()
  const fileRef = useRef<HTMLInputElement>(null)
  const [form, setForm] = useState({
    name: session?.user.name ?? '',
    regNo: session?.user.reg_no ?? '',
    dept: session?.user.department ?? '',
    year: String(session?.user.year ?? 3),
    eventName: '',
    fromDate: '',
    toDate: '',
  })
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 4000)
  }

  return (
    <div className="section-card">
      <div className="section-card-header">
        <h3>Single OD Application</h3>
        <p className="text-sm text-slate-500 mt-1">Apply for an on-duty request for one student</p>
      </div>
      {submitted && (
        <div className="mx-6 mt-4 px-4 py-3 bg-msajce-mint/30 border border-msajce-mint text-msajce-dark rounded-xl text-sm font-semibold">
          ✓ OD application submitted successfully! Your faculty will review it shortly.
        </div>
      )}
      <form onSubmit={handleSubmit} className="section-card-body grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="erp-label">Student Name</label>
          <input className="erp-input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
        </div>
        <div>
          <label className="erp-label">Register Number</label>
          <input className="erp-input font-mono" value={form.regNo} onChange={e => setForm(p => ({ ...p, regNo: e.target.value }))} required />
        </div>
        <div>
          <label className="erp-label">Department</label>
          <select className="erp-input" value={form.dept} onChange={e => setForm(p => ({ ...p, dept: e.target.value }))}>
            <option>Computer Science</option>
            <option>Electronics</option>
            <option>Mechanical</option>
            <option>Civil</option>
          </select>
        </div>
        <div>
          <label className="erp-label">Year</label>
          <select className="erp-input" value={form.year} onChange={e => setForm(p => ({ ...p, year: e.target.value }))}>
            {['1', '2', '3', '4'].map(y => <option key={y}>{y}</option>)}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="erp-label">Event Name</label>
          <input className="erp-input" value={form.eventName} onChange={e => setForm(p => ({ ...p, eventName: e.target.value }))} placeholder="e.g. Hackathon 2024 at IIT Madras" required />
        </div>
        <div>
          <label className="erp-label">From Date</label>
          <input type="date" className="erp-input" value={form.fromDate} onChange={e => setForm(p => ({ ...p, fromDate: e.target.value }))} required />
        </div>
        <div>
          <label className="erp-label">To Date</label>
          <input type="date" className="erp-input" value={form.toDate} min={form.fromDate} onChange={e => setForm(p => ({ ...p, toDate: e.target.value }))} required />
        </div>
        <div className="md:col-span-2">
          <label className="erp-label">Event Proof (PDF / Image)</label>
          <input ref={fileRef} type="file" accept="image/*,.pdf" className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-msajce-mint/30 file:text-msajce-dark file:font-semibold hover:file:bg-msajce-mint border border-slate-200 rounded-xl p-2" />
        </div>
        <div className="md:col-span-2">
          <button type="submit" className="erp-btn-primary">Submit OD Application</button>
        </div>
      </form>
    </div>
  )
}

// ── Bulk OD ─────────────────────────────────────────────────────────────────
function BulkODForm() {
  const [students, setStudents] = useState<BulkStudent[]>([emptyStudent()])
  const [commonEvent, setCommonEvent] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const addStudent = () => {
    if (students.length >= MAX_BULK) return
    setStudents(prev => [...prev, emptyStudent()])
  }

  const removeStudent = (idx: number) => {
    setStudents(prev => prev.filter((_, i) => i !== idx))
  }

  const updateStudent = (idx: number, field: keyof BulkStudent, value: string) => {
    setStudents(prev => prev.map((s, i) => i === idx ? { ...s, [field]: value } : s))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const empty = students.some(s => !s.name || !s.regNo)
    if (empty) { alert('Please fill in all student names and register numbers.'); return }
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 4000)
  }

  return (
    <div className="section-card">
      <div className="section-card-header flex items-center justify-between flex-wrap gap-2">
        <div>
          <h3>Bulk OD Application</h3>
          <p className="text-sm text-slate-500 mt-1">Apply for a group of students (maximum {MAX_BULK})</p>
        </div>
        <span className={`text-sm font-bold px-3 py-1 rounded-full ${students.length >= MAX_BULK ? 'bg-red-100 text-red-600' : 'bg-msajce-mint text-msajce-dark'}`}>
          {students.length} / {MAX_BULK} students
        </span>
      </div>

      {submitted && (
        <div className="mx-6 mt-4 px-4 py-3 bg-msajce-mint/30 border border-msajce-mint text-msajce-dark rounded-xl text-sm font-semibold">
          ✓ Bulk OD submitted for {students.length} student(s). Faculty will review shortly.
        </div>
      )}

      <form onSubmit={handleSubmit} className="section-card-body space-y-6">
        {/* Common Event Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-4 border-b border-slate-100">
          <div className="md:col-span-3">
            <label className="erp-label">Common Event Name</label>
            <input className="erp-input" value={commonEvent} onChange={e => setCommonEvent(e.target.value)} placeholder="e.g. Smart India Hackathon 2024" required />
          </div>
          <div>
            <label className="erp-label">From Date</label>
            <input type="date" className="erp-input" value={fromDate} onChange={e => setFromDate(e.target.value)} required />
          </div>
          <div>
            <label className="erp-label">To Date</label>
            <input type="date" className="erp-input" value={toDate} min={fromDate} onChange={e => setToDate(e.target.value)} required />
          </div>
        </div>

        {/* Student Entry Rows */}
        <div className="space-y-3">
          <div className="grid grid-cols-12 gap-2 text-xs font-bold text-slate-500 uppercase tracking-wide px-1 hidden md:grid">
            <span className="col-span-1">#</span>
            <span className="col-span-3">Student Name</span>
            <span className="col-span-3">Register No.</span>
            <span className="col-span-3">Department</span>
            <span className="col-span-1">Year</span>
            <span className="col-span-1"></span>
          </div>

          {students.map((student, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-center p-3 bg-slate-50 rounded-xl border border-slate-100">
              {/* Row number */}
              <div className="col-span-1 text-center">
                <span className="w-7 h-7 rounded-full bg-msajce-mint text-msajce-dark text-xs font-black flex items-center justify-center mx-auto">{idx + 1}</span>
              </div>
              {/* Name */}
              <div className="col-span-12 md:col-span-3">
                <input
                  className="erp-input text-sm"
                  placeholder="Student Name"
                  value={student.name}
                  onChange={e => updateStudent(idx, 'name', e.target.value)}
                  required
                />
              </div>
              {/* Reg No */}
              <div className="col-span-12 md:col-span-3">
                <input
                  className="erp-input text-sm font-mono"
                  placeholder="Register Number"
                  value={student.regNo}
                  onChange={e => updateStudent(idx, 'regNo', e.target.value)}
                  required
                />
              </div>
              {/* Dept */}
              <div className="col-span-12 md:col-span-3">
                <select className="erp-input text-sm" value={student.dept} onChange={e => updateStudent(idx, 'dept', e.target.value)}>
                  <option>Computer Science</option>
                  <option>Electronics</option>
                  <option>Mechanical</option>
                  <option>Civil</option>
                </select>
              </div>
              {/* Year */}
              <div className="col-span-6 md:col-span-1">
                <select className="erp-input text-sm" value={student.year} onChange={e => updateStudent(idx, 'year', e.target.value)}>
                  {['1', '2', '3', '4'].map(y => <option key={y}>{y}</option>)}
                </select>
              </div>
              {/* Remove */}
              <div className="col-span-6 md:col-span-1 text-center">
                {students.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeStudent(idx)}
                    className="w-7 h-7 rounded-full bg-red-50 hover:bg-red-100 text-red-500 font-black text-lg flex items-center justify-center mx-auto transition-all"
                    title="Remove student"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Add Student / Submit */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={addStudent}
            disabled={students.length >= MAX_BULK}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 font-bold text-sm transition-all ${students.length >= MAX_BULK ? 'border-slate-200 text-slate-300 cursor-not-allowed' : 'border-[#0E5C43] text-msajce-dark hover:bg-msajce-mint/30'}`}
          >
            <span className="text-lg leading-none">+</span> Add Student
            {students.length >= MAX_BULK && <span className="text-red-400">(Max {MAX_BULK} reached)</span>}
          </button>
          <button type="submit" className="erp-btn-primary">
            Submit Bulk OD ({students.length} student{students.length !== 1 ? 's' : ''})
          </button>
        </div>
      </form>
    </div>
  )
}

// ── OD Section ───────────────────────────────────────────────────────────────
export default function OdSection() {
  const [tab, setTab] = useState<'single' | 'bulk'>('single')

  return (
    <div>
      <div className="page-header">
        <h1>OD Application</h1>
        <p>Apply for on-duty requests for events and activities</p>
      </div>

      {/* Tab Toggle */}
      <div className="flex gap-2 mb-6 bg-slate-100 p-1 rounded-2xl w-fit">
        {(['single', 'bulk'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all capitalize ${tab === t ? 'bg-msajce-dark text-white shadow-md' : 'text-slate-600 hover:bg-white'}`}
          >
            {t === 'single' ? '👤 Single OD' : `👥 Bulk OD (up to ${MAX_BULK})`}
          </button>
        ))}
      </div>

      {tab === 'single' ? <SingleODForm /> : <BulkODForm />}
    </div>
  )
}
