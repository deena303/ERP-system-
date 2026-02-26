import { useState, useEffect, useCallback } from 'react'
import { mockDb } from '../data/mockData'
import type { AttendanceSummary } from '../types/database'

export function useAttendance(studentId?: string) {
  const [data, setData] = useState<AttendanceSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAttendance = useCallback(async () => {
    if (!studentId) return
    setLoading(true)
    setError(null)

    // Simulate async mock fetch
    setTimeout(() => {
      const rows = mockDb.attendance.getSummary(studentId)
      setData(rows)
      setLoading(false)
    }, 500)
  }, [studentId])

  useEffect(() => { fetchAttendance() }, [fetchAttendance])

  const totals = data.reduce(
    (acc, row) => ({
      working: acc.working + (row.total_count ?? 0),
      present: acc.present + (row.present_count ?? 0),
      od: acc.od + (row.od_count ?? 0),
    }),
    { working: 0, present: 0, od: 0 }
  )

  const overallPct =
    totals.working > 0
      ? (((totals.present + totals.od) / totals.working) * 100).toFixed(1)
      : '0.0'

  return { data, loading, error, totals, overallPct, refetch: fetchAttendance }
}
