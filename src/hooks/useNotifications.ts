import { useState, useEffect } from 'react'
import { mockDb } from '../data/mockData'
import type { Notification, UserRole } from '../types/database'

export function useNotifications(role: UserRole) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      // Simulate async mock fetch
      setTimeout(() => {
        const data = mockDb.notifications.getByRole(role)
        setNotifications(data)
        setLoading(false)
      }, 500)
    }
    fetch()

    // Mock real-time subscription (do nothing)
    return () => { }
  }, [role])

  return { notifications, loading }
}
