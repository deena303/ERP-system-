// ─── USER ROLES ──────────────────────────────────────────────────────────────
export type UserRole = 'student' | 'faculty' | 'hod' | 'junior-admin' | 'executive-admin' | 'super-admin'

// ─── ROLE PERMISSION MAP ─────────────────────────────────────────────────────
export const ROLE_HIERARCHY: Record<UserRole, number> = {
  'student': 0,
  'faculty': 1,
  'hod': 2,
  'junior-admin': 3,
  'executive-admin': 4,
  'super-admin': 5,
}

export function canModifyFrozenAttendance(role: UserRole): boolean {
  return role === 'super-admin'
}

export function canModifyAttendance(role: UserRole): boolean {
  return ['faculty', 'junior-admin', 'executive-admin', 'super-admin'].includes(role)
}

export function canManageTimetable(role: UserRole): boolean {
  return role === 'hod' || role === 'super-admin'
}

export function canViewAuditLogs(role: UserRole): boolean {
  return role === 'super-admin'
}

export function canManageRoles(role: UserRole): boolean {
  return role === 'super-admin'
}

// ─── CORE DATABASE TYPES ─────────────────────────────────────────────────────
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          username: string
          email: string
          name: string
          role: UserRole
          department: string | null
          reg_no: string | null
          year: number | null
          section: string | null
          mobile: string | null
          parent_mobile: string | null
          created_at: string
        }
        Insert: {
          id?: string
          username: string
          email: string
          name: string
          role: UserRole
          department?: string | null
          reg_no?: string | null
          year?: number | null
          section?: string | null
          mobile?: string | null
          parent_mobile?: string | null
        }
        Update: Partial<Database['public']['Tables']['users']['Insert']>
      }
      subjects: {
        Row: {
          id: string
          code: string
          name: string
          department: string
          semester: number
          created_at: string
        }
        Insert: { code: string; name: string; department: string; semester: number }
        Update: Partial<Database['public']['Tables']['subjects']['Insert']>
      }
      attendance: {
        Row: {
          id: string
          student_id: string
          subject_id: string
          date: string
          status: 'present' | 'absent' | 'od'
          marked_by: string
          created_at: string
          frozen: boolean
          modified_at: string | null
          modified_by: string | null
          modification_reason: string | null
        }
        Insert: {
          student_id: string
          subject_id: string
          date: string
          status: 'present' | 'absent' | 'od'
          marked_by: string
        }
        Update: Partial<Database['public']['Tables']['attendance']['Insert']> & {
          modification_reason?: string
        }
      }
      notifications: {
        Row: {
          id: string
          title: string
          message: string
          target_roles: UserRole[]
          target_departments?: string[]
          target_years?: number[]
          sent_by: string
          created_at: string
        }
        Insert: {
          title: string
          message: string
          target_roles: UserRole[]
          target_departments?: string[]
          target_years?: number[]
          sent_by: string
        }
        Update: Partial<Database['public']['Tables']['notifications']['Insert']>
      }
      faculty_assignments: {
        Row: {
          id: string
          faculty_id: string
          subject_id: string
          is_class_advisor: boolean
          department: string
          year: number
          created_at: string
        }
        Insert: { faculty_id: string; subject_id: string; is_class_advisor?: boolean; department: string; year: number }
        Update: Partial<Database['public']['Tables']['faculty_assignments']['Insert']>
      }
      portion_tracking: {
        Row: {
          id: string
          subject_id: string
          total_units: number
          units_completed: number
          percentage: number
          topics_remaining: string
          updated_at: string
        }
        Insert: { subject_id: string; total_units: number; units_completed: number; topics_remaining: string }
        Update: Partial<Database['public']['Tables']['portion_tracking']['Insert']>
      }
      timetable: {
        Row: {
          id: string
          department: string
          year: number
          section: string
          day: string
          periods: TimetablePeriod[]
          created_at: string
          updated_by: string | null
        }
      }
      od_requests: {
        Row: ODRequest
      }
    }
    Views: {
      attendance_summary: {
        Row: {
          student_id: string
          subject_id: string
          subject_code: string
          subject_name: string
          total_count: number
          present_count: number
          od_count: number
          absent_count: number
        }
      }
    }
    Functions: Record<string, never>
  }
}

// ─── TIMETABLE TYPES ─────────────────────────────────────────────────────────
export interface TimetablePeriod {
  hour: number        // 1-8
  subject_code: string
  subject_name: string
  faculty_id: string
  faculty_name: string
}

// ─── PLANNING TYPES (Faculty) ────────────────────────────────────────────────
export interface Topic {
  id: string
  name: string
  hours: number
}

export interface PlanningUnit {
  id: string
  unit_number: number
  title: string
  topics: Topic[]
  estimated_hours: number
  completed_hours: number
}

export interface CoursePlan {
  id: string
  subject_id: string
  subject_code: string
  subject_name: string
  faculty_id: string
  semester: number
  course_objectives: string[]   // 5 objectives
  course_outcomes: string[]     // CO1-CO5
  units: PlanningUnit[]
  created_at: string
}

// ─── OD TYPES ────────────────────────────────────────────────────────────────
export type ODStage = 'class_advisor' | 'hod' | 'vp' | 'principal' | 'approved' | 'rejected'

export interface ODRequest {
  id: string
  student_id: string
  student_name: string
  reg_no: string
  department: string
  year: number
  event_name: string
  from_date: string
  to_date: string
  proof_url: string | null
  status: 'pending' | 'approved' | 'rejected'
  current_stage: ODStage
  rejection_reason: string | null
  approved_by: string[] // List of user IDs who approved it
  created_at: string
}

// ─── ANNOUNCEMENT TYPES ──────────────────────────────────────────────────────
export interface Announcement {
  id: string
  title: string
  message: string
  target_roles: UserRole[]
  created_at: string
  sent_by: string
}

// ─── AUDIT LOG TYPES ─────────────────────────────────────────────────────────
export type AuditAction =
  | 'attendance_marked'
  | 'attendance_modified'
  | 'attendance_frozen_override'
  | 'timetable_created'
  | 'timetable_updated'
  | 'portion_updated'
  | 'role_created'
  | 'role_deleted'
  | 'permission_updated'
  | 'user_login'
  | 'user_logout'
  | 'notification_sent'
  | 'planning_updated'
  | 'login'
  | 'logout'
  | 'role_change'
  | 'od_submitted'
  | 'od_approved'
  | 'od_rejected'
  | 'announcement_posted'
  | 'impersonation_start'
  | 'impersonation_end'

export interface AuditLogEntry {
  id: string
  action: AuditAction
  user_id: string
  user_name: string
  user_role: UserRole
  timestamp: string
  details: string
  previous_value: string | null
  new_value: string | null
}

// ─── FEEDBACK ────────────────────────────────────────────────────────────────
export interface FeedbackEntry {
  id: string
  student_id: string
  month: string
  infrastructure: string
  faculty: string
  general: string
  created_at: string
}

// ─── EXPORTED ALIASES ────────────────────────────────────────────────────────
export type User = Database['public']['Tables']['users']['Row']
export type Subject = Database['public']['Tables']['subjects']['Row']
export type AttendanceRecord = Database['public']['Tables']['attendance']['Row']
export type Notification = Database['public']['Tables']['notifications']['Row']
export type AttendanceSummary = Database['public']['Views']['attendance_summary']['Row']
export type PortionTracking = Database['public']['Tables']['portion_tracking']['Row']
export type TimetableEntry = Database['public']['Tables']['timetable']['Row']

export interface StatsSummary {
  total_students: number
  total_faculty: number
  avg_attendance: number
  pending_ods: number
}
