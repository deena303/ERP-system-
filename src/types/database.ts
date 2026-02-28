export type UserRole = 'student' | 'faculty' | 'hod' | 'junior-admin' | 'executive-admin' | 'super-admin' | 'parent'

// ─── ROLE PERMISSION MAP ─────────────────────────────────────────────────────
export const ROLE_HIERARCHY: Record<UserRole, number> = {
  'parent': 0,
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
export type ODStage = 'hod' | 'vp' | 'principal' | 'approved' | 'rejected'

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

// ─── INTERNAL MARKS TYPES ────────────────────────────────────────────────────
export type InternalMarksStatus = 'draft' | 'locked' | 'approved_hod' | 'final_approved' | 'frozen'

export interface InternalMarksEntry {
  id: string
  student_id: string
  student_name: string
  reg_no: string
  subject_id: string
  subject_code: string
  subject_name: string
  department: string
  year: number
  semester: number
  faculty_id: string
  internalType: 'IAT1' | 'IAT2'
  section: string

  // Part A: Q1-Q4, 2 marks each (max 8)
  part_a: [number, number, number, number]

  // Part B: Default Q5-Q8, 13 marks each (max 52) — or 3×12 if Part C enabled
  part_b: number[]

  // Part C: Optional, 2 questions × 15 marks (max 30)
  part_c_enabled: boolean
  part_c: [number, number]

  // Activities (total 40)
  assignment: number       // max 10
  seminar: number          // max 10
  model_exam: number       // max 10
  attendance_weightage: number  // max 10

  // Auto-computed
  written_total: number    // raw total of parts
  written_scaled: number   // scaled to 60
  activities_total: number // sum of 4 fields (max 40)
  final_internal: number   // written_scaled + activities_total (max 100)

  // Status & workflow
  status: InternalMarksStatus
  locked_by: string | null
  locked_at: string | null
  approved_by_hod: string | null
  approved_at: string | null
  final_approved_by: string | null
  final_approved_at: string | null
  frozen_by: string | null
  frozen_at: string | null

  created_at: string
  updated_at: string
}

// ─── INTERNAL MARKS PERMISSION HELPERS ───────────────────────────────────────
export function canEditMarks(role: UserRole, status: InternalMarksStatus): boolean {
  if (role === 'faculty' && status === 'draft') return true
  if (role === 'hod' && (status === 'draft' || status === 'locked')) return true
  return false
}

export function canLockMarks(role: UserRole): boolean {
  return role === 'faculty'
}

export function canUnlockMarks(role: UserRole): boolean {
  return role === 'hod' || role === 'junior-admin'
}

export function canApproveMarks(role: UserRole): boolean {
  return role === 'hod' || role === 'executive-admin'
}

export function canFreezeMarks(role: UserRole): boolean {
  return role === 'executive-admin'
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

// ─── EXAMINATION & RESULTS ───────────────────────────────────────────────────
export type Grade = 'O' | 'A+' | 'A' | 'B+' | 'B' | 'C' | 'RA'

export interface ExternalMarksEntry {
  id: string
  student_id: string
  student_name: string
  reg_no: string
  subject_id: string
  subject_code: string
  subject_name: string
  department: string
  year: number
  semester: number
  faculty_id: string
  external_marks: number    // out of 100
  verified: boolean
  verified_by: string | null
  published: boolean
  created_at: string
  updated_at: string
}

export interface StudentResult {
  id: string
  student_id: string
  student_name: string
  reg_no: string
  subject_id: string
  subject_code: string
  subject_name: string
  department: string
  semester: number
  internal_marks: number    // scaled to 40
  external_marks: number    // scaled to 60
  total: number             // out of 100
  grade: Grade
  grade_point: number
  credits: number
  passed: boolean
}

export interface SemesterResult {
  student_id: string
  student_name: string
  reg_no: string
  semester: number
  subjects: StudentResult[]
  sgpa: number
  total_credits: number
  earned_credits: number
}

export interface BacklogEntry {
  id: string
  student_id: string
  student_name: string
  reg_no: string
  subject_id: string
  subject_code: string
  subject_name: string
  semester: number
  attempt_count: number
  cleared: boolean
  cleared_date: string | null
}

export function calculateGrade(total: number): { grade: Grade; gradePoint: number } {
  if (total >= 91) return { grade: 'O', gradePoint: 10 }
  if (total >= 81) return { grade: 'A+', gradePoint: 9 }
  if (total >= 71) return { grade: 'A', gradePoint: 8 }
  if (total >= 61) return { grade: 'B+', gradePoint: 7 }
  if (total >= 51) return { grade: 'B', gradePoint: 6 }
  if (total >= 40) return { grade: 'C', gradePoint: 5 }
  return { grade: 'RA', gradePoint: 0 }
}

export function canEnterExternalMarks(role: UserRole): boolean {
  return role === 'faculty'
}
export function canVerifyResults(role: UserRole): boolean {
  return role === 'hod'
}
export function canPublishResults(role: UserRole): boolean {
  return role === 'executive-admin'
}

// ─── FEE MANAGEMENT ─────────────────────────────────────────────────────────
export type FeeCategory = 'tuition' | 'exam' | 'transport' | 'hostel' | 'fine' | 'other'
export type FeePaymentStatus = 'pending' | 'partial' | 'paid' | 'overdue'

export interface FeeStructure {
  id: string
  academic_year: string
  semester: number
  department: string
  category: FeeCategory
  amount: number
  due_date: string
}

export interface FeePayment {
  id: string
  student_id: string
  student_name: string
  reg_no: string
  department: string
  semester: number
  fee_structure_id: string
  category: FeeCategory
  amount_due: number
  amount_paid: number
  payment_date: string | null
  status: FeePaymentStatus
  transaction_id: string | null
  receipt_no: string | null
  scholarship_applied: number
}

export interface Scholarship {
  id: string
  student_id: string
  student_name: string
  type: string
  amount: number
  semester: number
  status: 'applied' | 'approved' | 'disbursed' | 'rejected'
}

// ─── ADMISSION MANAGEMENT ────────────────────────────────────────────────────
export type AdmissionStatus =
  | 'enquiry_pending'
  | 'enquiry_approved'
  | 'enquiry_rejected'
  | 'application_submitted'
  | 'application_approved'
  | 'application_rejected'
  | 'admitted'

export interface Enquiry {
  id: string              // ENQ2026XXXX
  full_name: string
  email: string
  mobile: string
  state: string
  city: string
  course_interested: string
  department_interested: string
  hsc_percentage: number
  message?: string
  status: 'pending' | 'approved' | 'rejected'
  rejection_reason?: string
  created_at: string
}

export interface AdmissionApplication {
  id: string              // APP2026XXXX
  enquiry_id: string
  applicant_name: string
  dob: string
  gender: 'male' | 'female' | 'other'
  email: string
  mobile: string
  parent_name: string
  parent_mobile: string
  address: string
  tenth_mark: number
  twelfth_mark: number
  community: string
  department_selected: string
  documents_uploaded: {
    tenth_marksheet: string
    twelfth_marksheet: string
    community_cert: string
    transfer_cert: string
    passport_photo: string
  }
  status: AdmissionStatus
  reviewed_by: string | null
  remarks: string | null
  created_at: string
  updated_at: string
}

export interface SeatAllocation {
  department: string
  total_seats: number
  filled_seats: number
  reserved_seats: number
}

// ─── HR & FACULTY MANAGEMENT ────────────────────────────────────────────────
export type LeaveType = 'casual' | 'sick' | 'earned' | 'duty' | 'maternity'
export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled'

export interface LeaveRequest {
  id: string
  faculty_id: string
  faculty_name: string
  department: string
  leave_type: LeaveType
  from_date: string
  to_date: string
  days: number
  reason: string
  status: LeaveStatus
  approved_by: string | null
  remarks: string | null
  created_at: string
}

export interface FacultyWorkload {
  faculty_id: string
  faculty_name: string
  department: string
  subjects_assigned: number
  weekly_hours: number
  classes_per_week: number
  additional_duties: string[]
}

// ─── ACADEMIC LIFECYCLE ──────────────────────────────────────────────────────
export interface AcademicYear {
  id: string
  year_label: string      // e.g. '2025-2026'
  start_date: string
  end_date: string
  is_current: boolean
  semesters: SemesterConfig[]
}

export interface SemesterConfig {
  semester_number: number
  start_date: string
  end_date: string
  is_active: boolean
  is_frozen: boolean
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
  | 'marks_entered'
  | 'marks_locked'
  | 'marks_unlocked'
  | 'marks_approved'
  | 'marks_frozen'
  | 'external_marks_entered'
  | 'results_verified'
  | 'results_published'
  | 'fee_payment'
  | 'fee_modified'
  | 'enquiry_submitted'
  | 'enquiry_approved'
  | 'enquiry_rejected'
  | 'application_submitted'
  | 'application_approved'
  | 'application_rejected'
  | 'student_enrolled'
  | 'leave_applied'
  | 'leave_approved'
  | 'leave_rejected'
  | 'semester_frozen'
  | 'academic_year_created'
  | 'student_promoted'
  | 'login_failed'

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

// ─── PARENT PORTAL ──────────────────────────────────────────────────────────
export interface ParentConcern {
  id: string
  parent_id: string
  student_id: string
  subject_id?: string
  category: 'academic' | 'attendance' | 'fees' | 'other'
  concern_text: string
  status: 'pending' | 'addressed' | 'closed'
  response_text?: string
  created_at: string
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
