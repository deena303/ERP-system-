// Mock implementation for demonstration purposes.
// Real production app would use an API endpoint.

import { mockDb } from '../data/mockData'
import type { UserRole, AuditAction } from '../types/database'

export const auditLogger = {
    log: (action: AuditAction, userId: string, details: string) => {
        const user = mockDb.users.getAll().find(u => u.id === userId)

        const dbEntry = {
            id: `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            action,
            user_id: userId,
            user_name: user?.name || 'Unknown User',
            user_role: user?.role || 'student' as UserRole,
            timestamp: new Date().toISOString(),
            details,
            previous_value: null,
            new_value: null
        }

        // Push directly into the mock DB array to persist in memory
        mockDb.audit.getAll().unshift(dbEntry)

        console.log(`[AUDIT LOG] ${new Date().toISOString()} | ${action} by ${userId} | ${details}`)
    }
}
