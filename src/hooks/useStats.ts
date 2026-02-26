import { useState, useEffect } from 'react'
import { mockDb } from '../data/mockData'
import type { StatsSummary } from '../types/database'

export function useStats() {
  const [stats, setStats] = useState<StatsSummary>({
    total_students: 0,
    total_faculty: 0,
    avg_attendance: 0,
    pending_ods: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setTimeout(() => {
      const studentCount = mockDb.users.count('student')
      const facultyCount = mockDb.users.count('faculty')
      const attData = mockDb.attendance.getAllSummary()

      let avgAtt = 0
      if (attData.length > 0) {
        const total = attData.reduce((s: number, r) => s + (r.total_count ?? 0), 0)
        const present = attData.reduce((s: number, r) => s + (r.present_count ?? 0) + (r.od_count ?? 0), 0)
        avgAtt = total > 0 ? parseFloat(((present / total) * 100).toFixed(1)) : 0
      }

      setStats({
        total_students: studentCount,
        total_faculty: facultyCount,
        pending_ods: 0, // OD system removed per FRS
        avg_attendance: avgAtt,
      })
      setLoading(false)
    }, 500)
  }, [])

  return { stats, loading }
}
