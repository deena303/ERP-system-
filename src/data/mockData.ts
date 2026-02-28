import type {
    User, Subject, AttendanceSummary, UserRole, PortionTracking, TimetableEntry,
    Notification, AuditLogEntry, AuditAction, CoursePlan, TimetablePeriod,
    ODRequest, ODStage, Announcement, PlanningUnit, InternalMarksEntry,
    InternalMarksStatus, ExternalMarksEntry, StudentResult,
    BacklogEntry, FeeStructure, FeePayment,
    AdmissionApplication, AdmissionStatus, FeeCategory, FeePaymentStatus,
    LeaveRequest, LeaveType, LeaveStatus, FacultyWorkload, AcademicYear,
    ParentConcern, Enquiry
} from '../types/database';
import { calculateGrade } from '../types/database';

// ─── ADMISSION DATA ──────────────────────────────────────────────────────────
export const MOCK_ENQUIRIES: Enquiry[] = [
    {
        id: 'ENQ20260001',
        full_name: 'Harsh Vardhan',
        email: 'harsh@gmail.com',
        mobile: '9876543210',
        state: 'Tamil Nadu',
        city: 'Chennai',
        course_interested: 'B.E.',
        department_interested: 'Computer Science',
        hsc_percentage: 88,
        status: 'pending',
        created_at: '2026-02-01'
    },
    {
        id: 'ENQ20260002',
        full_name: 'Sneha Reddy',
        email: 'sneha@yahoo.com',
        mobile: '9876543211',
        state: 'Andhra Pradesh',
        city: 'Nellore',
        course_interested: 'B.E.',
        department_interested: 'Electronics',
        hsc_percentage: 92,
        status: 'approved',
        created_at: '2026-02-05'
    }
];

export const MOCK_APPLICATIONS: AdmissionApplication[] = [
    {
        id: 'APP20260001',
        enquiry_id: 'ENQ20260002',
        applicant_name: 'Sneha Reddy',
        dob: '2008-05-12',
        gender: 'female',
        email: 'sneha@yahoo.com',
        mobile: '9876543211',
        parent_name: 'Ram Reddy',
        parent_mobile: '9988776655',
        address: '123, Main Road, Nellore',
        tenth_mark: 480,
        twelfth_mark: 560,
        community: 'BC',
        department_selected: 'Electronics',
        documents_uploaded: {
            tenth_marksheet: '10th_Sneha.pdf',
            twelfth_marksheet: '12th_Sneha.pdf',
            community_cert: 'Comm_Sneha.pdf',
            transfer_cert: 'TC_Sneha.pdf',
            passport_photo: 'Photo_Sneha.jpg'
        },
        status: 'application_submitted',
        reviewed_by: null,
        remarks: null,
        created_at: '2026-02-10',
        updated_at: '2026-02-10'
    }
];

// ─── USERS ───────────────────────────────────────────────────────────────────
export const MOCK_USERS: User[] = [
    { id: 'u-1', username: 'student1', email: 'student1@msajce-edu.in', name: 'Arun Kumar', role: 'student', department: 'Computer Science', reg_no: '311821104001', year: 3, section: 'A', mobile: '9876543210', parent_mobile: '9876543211', created_at: '2024-01-01' },
    { id: 'u-2', username: 'student2', email: 'student2@msajce-edu.in', name: 'Priya Sharma', role: 'student', department: 'Computer Science', reg_no: '311821104002', year: 3, section: 'A', mobile: '9876543212', parent_mobile: '9876543213', created_at: '2024-01-01' },
    { id: 'u-3', username: 'student3', email: 'student3@msajce-edu.in', name: 'Rahul S', role: 'student', department: 'Computer Science', reg_no: '311821104003', year: 3, section: 'B', mobile: '9876543214', parent_mobile: '9876543215', created_at: '2024-01-01' },
    { id: 'u-4', username: 'student4', email: 'student4@msajce-edu.in', name: 'Deepa R', role: 'student', department: 'Electronics', reg_no: '311821105001', year: 2, section: 'A', mobile: '9876543216', parent_mobile: '9876543217', created_at: '2024-01-01' },
    { id: 'u-8', username: 'student5', email: 'student5@msajce-edu.in', name: 'Karthik M', role: 'student', department: 'Computer Science', reg_no: '311821104004', year: 3, section: 'A', mobile: '9876543220', parent_mobile: '9876543221', created_at: '2024-01-01' },
    { id: 'u-9', username: 'student6', email: 'student6@msajce-edu.in', name: 'Meera V', role: 'student', department: 'Computer Science', reg_no: '311821104005', year: 2, section: 'B', mobile: '9876543222', parent_mobile: '9876543223', created_at: '2024-01-01' },
    { id: 'u-10', username: 'student7', email: 'student7@msajce-edu.in', name: 'Suresh N', role: 'student', department: 'Electronics', reg_no: '311821105002', year: 3, section: 'A', mobile: '9876543224', parent_mobile: '9876543225', created_at: '2024-01-01' },
    { id: 'u-11', username: 'student8', email: 'student8@msajce-edu.in', name: 'Anitha B', role: 'student', department: 'Mechanical', reg_no: '311821106001', year: 2, section: 'A', mobile: '9876543226', parent_mobile: '9876543227', created_at: '2024-01-01' },
    { id: 'f-1', username: 'faculty1', email: 'faculty1@msajce-edu.in', name: 'Prof. R. Krishnan', role: 'faculty', department: 'Computer Science', reg_no: 'FAC001', year: null, section: null, mobile: '9876500001', parent_mobile: null, created_at: '2024-01-01' },
    { id: 'f-2', username: 'faculty2', email: 'faculty2@msajce-edu.in', name: 'Prof. S. Lakshmi', role: 'faculty', department: 'Computer Science', reg_no: 'FAC002', year: null, section: null, mobile: '9876500002', parent_mobile: null, created_at: '2024-01-01' },
    { id: 'f-3', username: 'faculty3', email: 'faculty3@msajce-edu.in', name: 'Prof. T. Ramesh', role: 'faculty', department: 'Electronics', reg_no: 'FAC003', year: null, section: null, mobile: '9876500003', parent_mobile: null, created_at: '2024-01-01' },
    { id: 'h-1', username: 'hod1', email: 'hod1@msajce-edu.in', name: 'Dr. G. Sivakumar', role: 'hod', department: 'Computer Science', reg_no: 'HOD001', year: null, section: null, mobile: '9876500010', parent_mobile: null, created_at: '2024-01-01' },
    { id: 'ja-1', username: 'jadmin1', email: 'jadmin1@msajce-edu.in', name: 'Dr. K. Venkatesh', role: 'junior-admin', department: 'Administration', reg_no: 'JA001', year: null, section: null, mobile: '9876500020', parent_mobile: null, created_at: '2024-01-01' },
    { id: 'ea-1', username: 'eadmin1', email: 'eadmin1@msajce-edu.in', name: 'Dr. M. Rajkumar', role: 'executive-admin', department: 'General', reg_no: 'EA001', year: null, section: null, mobile: '9876500030', parent_mobile: null, created_at: '2024-01-01' },
    { id: 'sa-1', username: 'superadmin', email: 'admin@msajce-edu.in', name: 'System Administrator', role: 'super-admin', department: 'IT', reg_no: 'SA001', year: null, section: null, mobile: '9876500099', parent_mobile: null, created_at: '2024-01-01' },
];

// ─── SUBJECTS ────────────────────────────────────────────────────────────────
export const MOCK_SUBJECTS: Subject[] = [
    { id: 's-1', code: 'CS8501', name: 'Data Structures', department: 'Computer Science', semester: 4, created_at: '2024-01-01' },
    { id: 's-2', code: 'CS8502', name: 'Operating Systems', department: 'Computer Science', semester: 4, created_at: '2024-01-01' },
    { id: 's-3', code: 'CS8503', name: 'Database Management', department: 'Computer Science', semester: 4, created_at: '2024-01-01' },
    { id: 's-4', code: 'CS8504', name: 'Computer Networks', department: 'Computer Science', semester: 4, created_at: '2024-01-01' },
    { id: 's-5', code: 'EC8501', name: 'Digital Signal Processing', department: 'Electronics', semester: 4, created_at: '2024-01-01' },
    { id: 's-6', code: 'ME8501', name: 'Thermodynamics', department: 'Mechanical', semester: 4, created_at: '2024-01-01' },
];

// ─── ATTENDANCE SUMMARY ──────────────────────────────────────────────────────
export const MOCK_ATTENDANCE_SUMMARY: AttendanceSummary[] = [
    { student_id: 'u-1', subject_id: 's-1', subject_code: 'CS8501', subject_name: 'Data Structures', total_count: 50, present_count: 41, od_count: 3, absent_count: 6 },
    { student_id: 'u-1', subject_id: 's-2', subject_code: 'CS8502', subject_name: 'Operating Systems', total_count: 40, present_count: 35, od_count: 2, absent_count: 3 },
    { student_id: 'u-1', subject_id: 's-3', subject_code: 'CS8503', subject_name: 'Database Management', total_count: 50, present_count: 34, od_count: 4, absent_count: 12 },
    { student_id: 'u-1', subject_id: 's-4', subject_code: 'CS8504', subject_name: 'Computer Networks', total_count: 45, present_count: 38, od_count: 2, absent_count: 5 },
    { student_id: 'u-2', subject_id: 's-1', subject_code: 'CS8501', subject_name: 'Data Structures', total_count: 50, present_count: 44, od_count: 1, absent_count: 5 },
    { student_id: 'u-2', subject_id: 's-2', subject_code: 'CS8502', subject_name: 'Operating Systems', total_count: 40, present_count: 35, od_count: 0, absent_count: 5 },
    { student_id: 'u-2', subject_id: 's-3', subject_code: 'CS8503', subject_name: 'Database Management', total_count: 50, present_count: 42, od_count: 1, absent_count: 7 },
    { student_id: 'u-3', subject_id: 's-1', subject_code: 'CS8501', subject_name: 'Data Structures', total_count: 50, present_count: 32, od_count: 2, absent_count: 16 },
    { student_id: 'u-4', subject_id: 's-5', subject_code: 'EC8501', subject_name: 'Digital Signal Processing', total_count: 45, present_count: 40, od_count: 1, absent_count: 4 },
    // Adding more for HOD view testing
    { student_id: 'u-8', subject_id: 's-1', subject_code: 'CS8501', subject_name: 'Data Structures', total_count: 50, present_count: 48, od_count: 1, absent_count: 1 },
    { student_id: 'u-8', subject_id: 's-2', subject_code: 'CS8502', subject_name: 'Operating Systems', total_count: 40, present_count: 38, od_count: 1, absent_count: 1 },
];

// ─── PORTION TRACKING ────────────────────────────────────────────────────────
export const MOCK_PORTION: PortionTracking[] = [
    { id: 'p-1', subject_id: 's-1', total_units: 5, units_completed: 3.5, percentage: 70, topics_remaining: 'AVL Trees, B-Trees, Graph Algorithms', updated_at: '2024-03-15' },
    { id: 'p-2', subject_id: 's-2', total_units: 5, units_completed: 4.0, percentage: 80, topics_remaining: 'Virtual Memory, Deadlock Recovery', updated_at: '2024-03-18' },
    { id: 'p-3', subject_id: 's-3', total_units: 5, units_completed: 4.0, percentage: 80, topics_remaining: 'Normalization Advanced, Transactions', updated_at: '2024-03-20' },
    { id: 'p-4', subject_id: 's-4', total_units: 5, units_completed: 3.0, percentage: 60, topics_remaining: 'TCP/IP, Routing Protocols, Application Layer', updated_at: '2024-03-22' },
];

// ─── TIMETABLE ───────────────────────────────────────────────────────────────
export const MOCK_TIMETABLE: TimetableEntry[] = [
    {
        id: 'tt-1', department: 'Computer Science', year: 3, section: 'A', day: 'Monday', periods: [
            { hour: 1, subject_code: 'CS8501', subject_name: 'Data Structures', faculty_id: 'f-1', faculty_name: 'Prof. R. Krishnan' },
            { hour: 2, subject_code: 'CS8502', subject_name: 'Operating Systems', faculty_id: 'f-2', faculty_name: 'Prof. S. Lakshmi' },
            { hour: 3, subject_code: 'CS8503', subject_name: 'Database Management', faculty_id: 'f-1', faculty_name: 'Prof. R. Krishnan' },
            { hour: 4, subject_code: 'CS8504', subject_name: 'Computer Networks', faculty_id: 'f-2', faculty_name: 'Prof. S. Lakshmi' },
            { hour: 5, subject_code: 'CS8501', subject_name: 'Data Structures', faculty_id: 'f-1', faculty_name: 'Prof. R. Krishnan' },
            { hour: 6, subject_code: 'CS8502', subject_name: 'Operating Systems', faculty_id: 'f-2', faculty_name: 'Prof. S. Lakshmi' },
            { hour: 7, subject_code: 'CS8503', subject_name: 'Database Management', faculty_id: 'f-1', faculty_name: 'Prof. R. Krishnan' },
        ], created_at: '2024-01-15', updated_by: 'h-1'
    },
    {
        id: 'tt-2', department: 'Computer Science', year: 3, section: 'A', day: 'Tuesday', periods: [
            { hour: 1, subject_code: 'CS8503', subject_name: 'Database Management', faculty_id: 'f-1', faculty_name: 'Prof. R. Krishnan' },
            { hour: 2, subject_code: 'CS8504', subject_name: 'Computer Networks', faculty_id: 'f-2', faculty_name: 'Prof. S. Lakshmi' },
            { hour: 3, subject_code: 'CS8501', subject_name: 'Data Structures', faculty_id: 'f-1', faculty_name: 'Prof. R. Krishnan' },
            { hour: 4, subject_code: 'CS8502', subject_name: 'Operating Systems', faculty_id: 'f-2', faculty_name: 'Prof. S. Lakshmi' },
            { hour: 5, subject_code: 'CS8503', subject_name: 'Database Management', faculty_id: 'f-1', faculty_name: 'Prof. R. Krishnan' },
            { hour: 6, subject_code: 'CS8504', subject_name: 'Computer Networks', faculty_id: 'f-2', faculty_name: 'Prof. S. Lakshmi' },
            { hour: 7, subject_code: 'CS8501', subject_name: 'Data Structures', faculty_id: 'f-1', faculty_name: 'Prof. R. Krishnan' },
        ], created_at: '2024-01-15', updated_by: 'h-1'
    },
    {
        id: 'tt-3', department: 'Computer Science', year: 3, section: 'A', day: 'Wednesday', periods: [
            { hour: 1, subject_code: 'CS8504', subject_name: 'Computer Networks', faculty_id: 'f-2', faculty_name: 'Prof. S. Lakshmi' },
            { hour: 2, subject_code: 'CS8501', subject_name: 'Data Structures', faculty_id: 'f-1', faculty_name: 'Prof. R. Krishnan' },
            { hour: 3, subject_code: 'CS8502', subject_name: 'Operating Systems', faculty_id: 'f-2', faculty_name: 'Prof. S. Lakshmi' },
            { hour: 4, subject_code: 'CS8503', subject_name: 'Database Management', faculty_id: 'f-1', faculty_name: 'Prof. R. Krishnan' },
            { hour: 5, subject_code: 'CS8504', subject_name: 'Computer Networks', faculty_id: 'f-2', faculty_name: 'Prof. S. Lakshmi' },
            { hour: 6, subject_code: 'CS8501', subject_name: 'Data Structures', faculty_id: 'f-1', faculty_name: 'Prof. R. Krishnan' },
            { hour: 7, subject_code: 'CS8502', subject_name: 'Operating Systems', faculty_id: 'f-2', faculty_name: 'Prof. S. Lakshmi' },
        ], created_at: '2024-01-15', updated_by: 'h-1'
    },
    {
        id: 'tt-4', department: 'Computer Science', year: 3, section: 'A', day: 'Thursday', periods: [
            { hour: 1, subject_code: 'CS8502', subject_name: 'Operating Systems', faculty_id: 'f-2', faculty_name: 'Prof. S. Lakshmi' },
            { hour: 2, subject_code: 'CS8503', subject_name: 'Database Management', faculty_id: 'f-1', faculty_name: 'Prof. R. Krishnan' },
            { hour: 3, subject_code: 'CS8504', subject_name: 'Computer Networks', faculty_id: 'f-2', faculty_name: 'Prof. S. Lakshmi' },
            { hour: 4, subject_code: 'CS8501', subject_name: 'Data Structures', faculty_id: 'f-1', faculty_name: 'Prof. R. Krishnan' },
            { hour: 5, subject_code: 'CS8502', subject_name: 'Operating Systems', faculty_id: 'f-2', faculty_name: 'Prof. S. Lakshmi' },
            { hour: 6, subject_code: 'CS8503', subject_name: 'Database Management', faculty_id: 'f-1', faculty_name: 'Prof. R. Krishnan' },
            { hour: 7, subject_code: 'CS8504', subject_name: 'Computer Networks', faculty_id: 'f-2', faculty_name: 'Prof. S. Lakshmi' },
        ], created_at: '2024-01-15', updated_by: 'h-1'
    },
    {
        id: 'tt-5', department: 'Computer Science', year: 3, section: 'A', day: 'Friday', periods: [
            { hour: 1, subject_code: 'CS8501', subject_name: 'Data Structures', faculty_id: 'f-1', faculty_name: 'Prof. R. Krishnan' },
            { hour: 2, subject_code: 'CS8504', subject_name: 'Computer Networks', faculty_id: 'f-2', faculty_name: 'Prof. S. Lakshmi' },
            { hour: 3, subject_code: 'CS8503', subject_name: 'Database Management', faculty_id: 'f-1', faculty_name: 'Prof. R. Krishnan' },
            { hour: 4, subject_code: 'CS8502', subject_name: 'Operating Systems', faculty_id: 'f-2', faculty_name: 'Prof. S. Lakshmi' },
            { hour: 5, subject_code: 'CS8501', subject_name: 'Data Structures', faculty_id: 'f-1', faculty_name: 'Prof. R. Krishnan' },
            { hour: 6, subject_code: 'CS8504', subject_name: 'Computer Networks', faculty_id: 'f-2', faculty_name: 'Prof. S. Lakshmi' },
            { hour: 7, subject_code: 'CS8503', subject_name: 'Database Management', faculty_id: 'f-1', faculty_name: 'Prof. R. Krishnan' },
        ], created_at: '2024-01-15', updated_by: 'h-1'
    },
];

// ─── NOTIFICATIONS ───────────────────────────────────────────────────────────
export let MOCK_NOTIFICATIONS: Notification[] = [
    { id: 'n-1', title: 'Semester Exam Schedule Published', message: 'End semester exams start from April 15, 2025. Check your department notice board.', target_roles: ['student', 'faculty'], sent_by: 'ea-1', created_at: '2024-03-20' },
    { id: 'n-2', title: 'Faculty Meeting – March 25', message: 'All faculty members are requested to attend the meeting at 10:00 AM in the Conference Hall.', target_roles: ['faculty', 'hod'], sent_by: 'ea-1', created_at: '2024-03-18' },
    { id: 'n-3', title: 'Attendance Shortage Alert', message: 'Students with attendance below 75% must meet their HOD immediately.', target_roles: ['student'], sent_by: 'h-1', created_at: '2024-03-15' },
    { id: 'n-4', title: 'Workshop on Cloud Computing', message: 'A two-day workshop on cloud computing will be held on April 5–6 in Lab 4.', target_roles: ['student', 'faculty'], sent_by: 'h-1', created_at: '2024-03-10' },
    { id: 'n-5', title: 'Internal Assessment Schedule', message: 'Internal assessments for Semester IV will be conducted from March 28 to April 2.', target_roles: ['student', 'faculty', 'hod'], sent_by: 'ea-1', created_at: '2024-03-08' },
];

// ─── OD REQUESTS ─────────────────────────────────────────────────────────────
export let MOCK_OD_REQUESTS: ODRequest[] = [
    {
        id: 'od-1', student_id: 'u-1', student_name: 'Arun Kumar', reg_no: '311821104001', department: 'Computer Science', year: 3,
        event_name: 'Hackathon 2024', from_date: '2024-03-25', to_date: '2024-03-26', proof_url: null,
        status: 'pending', current_stage: 'hod', rejection_reason: null, approved_by: [], created_at: '2024-03-20'
    },
    {
        id: 'od-2', student_id: 'u-2', student_name: 'Priya Sharma', reg_no: '311821104002', department: 'Computer Science', year: 3,
        event_name: 'Inter-College Sports', from_date: '2024-03-22', to_date: '2024-03-22', proof_url: null,
        status: 'pending', current_stage: 'hod', rejection_reason: null, approved_by: ['f-1'], created_at: '2024-03-19'
    }
];

// ─── ANNOUNCEMENTS ───────────────────────────────────────────────────────────
export let MOCK_ANNOUNCEMENTS: Announcement[] = [];

// ─── PLANNING DATA ───────────────────────────────────────────────────────────
export const MOCK_PLANNING: CoursePlan[] = [
    {
        id: 'cp-1', subject_id: 's-1', subject_code: 'CS8501', subject_name: 'Data Structures',
        faculty_id: 'f-1', semester: 4,
        course_objectives: [
            'Understand linear and non-linear data structures',
            'Learn efficient algorithms for searching and sorting',
            'Analyze time and space complexity',
            'Implement tree and graph data structures',
            'Apply data structures to real-world problems',
        ],
        course_outcomes: [
            'CO1: Apply array, linked list, stack and queue for problem solving',
            'CO2: Implement tree structures including BST, AVL, and B-Trees',
            'CO3: Apply graph algorithms for shortest path and traversal',
            'CO4: Analyze algorithm efficiency using Big-O notation',
            'CO5: Design solutions using appropriate data structures',
        ],
        units: [
            { id: 'u1-1', unit_number: 1, title: 'Linear Data Structures', topics: [], estimated_hours: 12, completed_hours: 0 },
            { id: 'u1-2', unit_number: 2, title: 'Trees', topics: [], estimated_hours: 14, completed_hours: 0 },
            { id: 'u1-3', unit_number: 3, title: 'Graphs', topics: [], estimated_hours: 12, completed_hours: 0 },
            { id: 'u1-4', unit_number: 4, title: 'Sorting & Searching', topics: [], estimated_hours: 10, completed_hours: 0 },
            { id: 'u1-5', unit_number: 5, title: 'Advanced Topics', topics: [], estimated_hours: 8, completed_hours: 0 },
        ],
        created_at: '2024-01-10',
    },
    {
        id: 'cp-2', subject_id: 's-2', subject_code: 'CS8502', subject_name: 'Operating Systems',
        faculty_id: 'f-2', semester: 4,
        course_objectives: [
            'Understand OS fundamentals and process management',
            'Learn memory management techniques',
            'Explore file system concepts',
            'Understand virtualization concepts',
            'Analyze cloud deployment models',
        ],
        course_outcomes: [
            'CO1: Explain process scheduling and synchronization',
            'CO2: Implement memory management strategies',
            'CO3: Design file system organization',
            'CO4: Apply virtualization concepts',
            'CO5: Evaluate cloud security mechanisms',
        ],
        units: [
            { id: 'u2-1', unit_number: 1, title: 'Process Management', topics: [], estimated_hours: 12, completed_hours: 0 },
            { id: 'u2-2', unit_number: 2, title: 'Memory Management', topics: [], estimated_hours: 10, completed_hours: 0 },
            { id: 'u2-3', unit_number: 3, title: 'File Systems', topics: [], estimated_hours: 8, completed_hours: 0 },
            { id: 'u2-4', unit_number: 4, title: 'Virtualization', topics: [], estimated_hours: 8, completed_hours: 0 },
            { id: 'u2-5', unit_number: 5, title: 'Cloud & Security', topics: [], estimated_hours: 6, completed_hours: 0 },
        ],
        created_at: '2024-01-10',
    },
];

// ─── AUDIT LOGS ──────────────────────────────────────────────────────────────
export let MOCK_AUDIT_LOGS: AuditLogEntry[] = [
    { id: 'al-1', action: 'user_login', user_id: 'f-1', user_name: 'Prof. R. Krishnan', user_role: 'faculty', timestamp: new Date(Date.now() - 3600000).toISOString(), details: 'Faculty login', previous_value: null, new_value: null },
    { id: 'al-2', action: 'attendance_marked', user_id: 'f-1', user_name: 'Prof. R. Krishnan', user_role: 'faculty', timestamp: new Date(Date.now() - 3000000).toISOString(), details: 'Marked attendance for CS8501, Year 3, Section A (8 students)', previous_value: null, new_value: 'P:6 A:1 OD:1' },
    { id: 'al-3', action: 'timetable_updated', user_id: 'h-1', user_name: 'Dr. G. Sivakumar', user_role: 'hod', timestamp: new Date(Date.now() - 7200000).toISOString(), details: 'Updated Monday timetable for CSE Year 3', previous_value: 'CS8503 Hr-3', new_value: 'CS8504 Hr-3' },
    // ─── INTERNAL MARKS ──────────────────────────────────────────────────────────
    { id: 'al-4', action: 'portion_updated', user_id: 'f-2', user_name: 'Prof. S. Lakshmi', user_role: 'faculty', timestamp: new Date(Date.now() - 86400000).toISOString(), details: 'Updated portion for CS8502 - Unit 4 Virtualization', previous_value: '2 hrs completed', new_value: '4 hrs completed' },
    { id: 'al-5', action: 'notification_sent', user_id: 'ea-1', user_name: 'Dr. M. Rajkumar', user_role: 'executive-admin', timestamp: new Date(Date.now() - 172800000).toISOString(), details: 'Sent broadcast: Semester Exam Schedule Published', previous_value: null, new_value: 'Target: student, faculty' },
];

// ─── INTERNAL MARKS UTILS ────────────────────────────────────────────────────
function computeWritten(entry: Omit<InternalMarksEntry, 'written_total' | 'written_scaled' | 'activities_total' | 'final_internal'>): { written_total: number; written_scaled: number; activities_total: number; final_internal: number } {
    const partASum = entry.part_a.reduce((a: number, b: number) => a + b, 0)
    const partBSum = entry.part_b.reduce((a: number, b: number) => a + b, 0)
    const partCSum = entry.part_c_enabled ? entry.part_c.reduce((a: number, b: number) => a + b, 0) : 0
    const written_total = partASum + partBSum + partCSum
    const maxWritten = entry.part_c_enabled ? (8 + 36 + 30) : (8 + 52) // 74 or 60
    const written_scaled = Math.round((written_total / maxWritten) * 60 * 10) / 10
    const activities_total = entry.assignment + entry.seminar + entry.model_exam + entry.attendance_weightage
    const final_internal = Math.round((written_scaled + activities_total) * 10) / 10
    return { written_total, written_scaled: Math.min(written_scaled, 60), activities_total: Math.min(activities_total, 40), final_internal: Math.min(final_internal, 100) }
}

export let MOCK_INTERNAL_MARKS: InternalMarksEntry[] = [];
export let MOCK_EXTERNAL_MARKS: ExternalMarksEntry[] = [];
export let MOCK_STUDENT_RESULTS: StudentResult[] = [];
export let MOCK_BACKLOGS: BacklogEntry[] = [];

// ─── MOCK DB ─────────────────────────────────────────────────────────────────
let auditIdCounter = 1;

export const mockDb = {
    users: {
        find: (username: string) => MOCK_USERS.find(u => u.username === username),
        findByEmail: (email: string) => MOCK_USERS.find(u => u.email === email),
        findById: (id: string) => MOCK_USERS.find(u => u.id === id),
        getAll: () => MOCK_USERS,
        getStudents: () => MOCK_USERS.filter(u => u.role === 'student'),
        getFaculty: () => MOCK_USERS.filter(u => u.role === 'faculty'),
        filter: (dept?: string, year?: number, section?: string) =>
            MOCK_USERS.filter(u => u.role === 'student' &&
                (!dept || u.department === dept) &&
                (!year || u.year === year) &&
                (!section || u.section === section)),
        count: (role: UserRole) => MOCK_USERS.filter(u => u.role === role).length,
        bulkUpload: (students: Partial<User>[], dept: string, userId: string) => {
            students.forEach(s => {
                if (MOCK_USERS.find(u => u.reg_no === s.reg_no)) return; // Skip duplicates
                const newUser: User = {
                    id: `u-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                    username: s.reg_no || `std-${Date.now()}`,
                    email: `${(s.reg_no || 'student').toLowerCase()}@msajce-edu.in`,
                    name: s.name || 'Unknown student',
                    role: 'student',
                    department: dept,
                    year: s.year || 1,
                    section: s.section || 'A',
                    reg_no: s.reg_no || '',
                    mobile: s.mobile || '',
                    parent_mobile: s.parent_mobile || '',
                    created_at: new Date().toISOString()
                };
                MOCK_USERS.push(newUser);
            });
            mockDb.audit.log('student_enrolled', userId, `Bulk uploaded ${students.length} students for ${dept}`);
        },
        getShortageStudents: (threshold = 75) => {
            const students = MOCK_USERS.filter(u => u.role === 'student')
            return students.filter(s => {
                const summary = MOCK_ATTENDANCE_SUMMARY.filter(a => a.student_id === s.id)
                if (summary.length === 0) return false
                const total = summary.reduce((a, r) => a + r.total_count, 0)
                const present = summary.reduce((a, r) => a + r.present_count + r.od_count, 0)
                return total > 0 && (present / total) * 100 < threshold
            })
        },
    },
    attendance: {
        getSummary: (studentId: string) => MOCK_ATTENDANCE_SUMMARY.filter(a => a.student_id === studentId),
        getAllSummary: () => MOCK_ATTENDANCE_SUMMARY,
        getDeptStats: () => {
            const depts = Array.from(new Set(MOCK_USERS.map(u => u.department).filter(Boolean)));
            return depts.map(d => ({
                dept: d!,
                students: MOCK_USERS.filter(u => u.department === d && u.role === 'student').length,
                avgAttendance: 85, // Dummy for now
                performance: 75
            }));
        },
        getStudentPercentage: (studentId: string) => {
            const summary = MOCK_ATTENDANCE_SUMMARY.filter(a => a.student_id === studentId)
            const total = summary.reduce((a, r) => a + r.total_count, 0)
            const present = summary.reduce((a, r) => a + r.present_count + r.od_count, 0)
            return total > 0 ? ((present / total) * 100).toFixed(1) : '0.0'
        },
        getSubjectWiseAttendance: (studentId: string) => {
            return MOCK_ATTENDANCE_SUMMARY.filter(a => a.student_id === studentId)
        },
        /** Check if an attendance record is frozen (>24 hours old) */
        isFrozen: (recordDate: string): boolean => {
            const recordTime = new Date(recordDate).getTime()
            const now = Date.now()
            return (now - recordTime) > 24 * 60 * 60 * 1000 // 24 hours
        },
    },
    portion: {
        getAll: () => MOCK_PORTION,
        getBySubject: (subId: string) => MOCK_PORTION.find(p => p.subject_id === subId),
    },
    timetable: {
        get: (dept: string, year: number, section?: string) =>
            MOCK_TIMETABLE.filter(t => t.department === dept && t.year === year && (!section || t.section === section)),
        getByDay: (dept: string, year: number, day: string, section?: string) =>
            MOCK_TIMETABLE.find(t => t.department === dept && t.year === year && t.day === day && (!section || t.section === section)),
        getAll: () => MOCK_TIMETABLE,
        update: (id: string, periods: TimetablePeriod[], updatedBy: string) => {
            const entry = MOCK_TIMETABLE.find(t => t.id === id)
            if (entry) {
                const oldPeriods = JSON.stringify(entry.periods)
                entry.periods = periods
                entry.updated_by = updatedBy
                mockDb.audit.log('timetable_updated', updatedBy, `Updated timetable ${entry.day} ${entry.department} Year ${entry.year}`, oldPeriods, JSON.stringify(periods))
            }
        },
    },
    notifications: {
        getByRole: (role: UserRole) => MOCK_NOTIFICATIONS.filter(n => n.target_roles.includes(role)),
        getAll: () => MOCK_NOTIFICATIONS,
        add: (notif: Notification) => {
            MOCK_NOTIFICATIONS = [notif, ...MOCK_NOTIFICATIONS]
            return notif
        }
    },
    od: {
        getAll: () => MOCK_OD_REQUESTS,
        getByUser: (userId: string) => MOCK_OD_REQUESTS.filter(od => od.student_id === userId),
        getByStage: (stage: ODStage) => MOCK_OD_REQUESTS.filter(od => od.current_stage === stage && od.status === 'pending'),
        submit: (data: Partial<ODRequest>, student: User) => {
            const newOd: ODRequest = {
                id: `od-${Date.now()}`,
                student_id: student.id,
                student_name: student.name,
                reg_no: student.reg_no || '',
                department: student.department || '',
                year: student.year || 0,
                event_name: data.event_name || '',
                from_date: data.from_date || '',
                to_date: data.to_date || '',
                proof_url: data.proof_url || null,
                status: 'pending',
                current_stage: 'hod',
                rejection_reason: null,
                approved_by: [],
                created_at: new Date().toISOString()
            }
            MOCK_OD_REQUESTS = [newOd, ...MOCK_OD_REQUESTS]

            // Notify HOD
            mockDb.notifications.add({
                id: `n-sub-${Date.now()}`,
                title: 'New OD Request',
                message: `${student.name} has submitted an OD request for ${newOd.event_name}.`,
                target_roles: ['hod'],
                target_departments: [newOd.department],
                sent_by: student.id,
                created_at: new Date().toISOString()
            })

            mockDb.audit.log('od_submitted', student.id, `Submitted OD for ${newOd.event_name}`)
            return newOd
        },
        approve: (odId: string, userId: string) => {
            const od = MOCK_OD_REQUESTS.find(o => o.id === odId)
            if (od) {
                const stages: ODStage[] = ['hod', 'vp', 'principal', 'approved']
                const currentIndex = stages.indexOf(od.current_stage)
                if (currentIndex < stages.length - 1) {
                    od.current_stage = stages[currentIndex + 1]
                    od.approved_by.push(userId)

                    if (od.current_stage === 'approved') {
                        od.status = 'approved'
                        mockDb.notifications.add({
                            id: `n-${Date.now()}`,
                            title: 'OD Approved',
                            message: `Your OD for ${od.event_name} has been fully approved by Principal.`,
                            target_roles: ['student'],
                            target_departments: [od.department],
                            sent_by: userId,
                            created_at: new Date().toISOString()
                        })
                    }

                    mockDb.audit.log('od_approved', userId, `Approved OD ${odId} at stage ${od.current_stage}`)
                }
            }
        },
        reject: (odId: string, userId: string, reason: string) => {
            const od = MOCK_OD_REQUESTS.find(o => o.id === odId)
            if (od) {
                od.status = 'rejected'
                od.current_stage = 'rejected'
                od.rejection_reason = reason

                mockDb.notifications.add({
                    id: `n-${Date.now()}`,
                    title: 'OD Rejected',
                    message: `Your OD for ${od.event_name} was rejected. Reason: ${reason}`,
                    target_roles: ['student'],
                    target_departments: [od.department],
                    sent_by: userId,
                    created_at: new Date().toISOString()
                })

                mockDb.audit.log('od_rejected', userId, `Rejected OD ${odId}. Reason: ${reason}`)
            }
        }
    },
    announcements: {
        getAll: () => MOCK_ANNOUNCEMENTS,
        post: (data: Partial<Announcement>, senderId: string) => {
            const newAnn: Announcement = {
                id: `ann-${Date.now()}`,
                title: data.title || '',
                message: data.message || '',
                target_roles: data.target_roles || [],
                created_at: new Date().toISOString(),
                sent_by: senderId
            }
            MOCK_ANNOUNCEMENTS = [newAnn, ...MOCK_ANNOUNCEMENTS]

            // Also create a notification
            mockDb.notifications.add({
                id: `n-${Date.now()}`,
                title: `Announcement: ${newAnn.title}`,
                message: newAnn.message,
                target_roles: newAnn.target_roles,
                sent_by: senderId,
                created_at: new Date().toISOString()
            })

            mockDb.audit.log('announcement_posted', senderId, `Posted announcement: ${newAnn.title}`)
            return newAnn
        }
    },
    planning: {
        getAll: () => MOCK_PLANNING,
        getByFaculty: (facultyId: string) => MOCK_PLANNING.filter(p => p.faculty_id === facultyId),
        getBySubject: (subjectId: string) => MOCK_PLANNING.find(p => p.subject_id === subjectId),
        update: (id: string, objectives: string[], outcomes: string[], units: PlanningUnit[], userId: string) => {
            const plan = MOCK_PLANNING.find(p => p.id === id)
            if (plan) {
                plan.course_objectives = objectives
                plan.course_outcomes = outcomes
                plan.units = units
                mockDb.audit.log('planning_updated', userId, `Updated course plan for ${plan.subject_code} including units/topics`)
            }
        },
    },
    subjects: {
        getAll: () => MOCK_SUBJECTS,
        getByDept: (dept: string) => MOCK_SUBJECTS.filter(s => s.department === dept),
    },
    audit: {
        getAll: () => MOCK_AUDIT_LOGS,
        getByAction: (action: AuditAction) => MOCK_AUDIT_LOGS.filter(l => l.action === action),
        getByUser: (userId: string) => MOCK_AUDIT_LOGS.filter(l => l.user_id === userId),
        log: (action: AuditAction, userId: string, details: string, previousValue: string | null = null, newValue: string | null = null) => {
            const user = MOCK_USERS.find(u => u.id === userId)
            const entry: AuditLogEntry = {
                id: `al-${auditIdCounter++}`,
                action,
                user_id: userId,
                user_name: user?.name ?? 'Unknown',
                user_role: user?.role ?? 'student',
                timestamp: new Date().toISOString(),
                details,
                previous_value: previousValue,
                new_value: newValue,
            }
            MOCK_AUDIT_LOGS = [entry, ...MOCK_AUDIT_LOGS]
            return entry
        },
    },
    internalMarks: {
        getAll: () => MOCK_INTERNAL_MARKS,
        getByFilters: (dept: string, year: number, section: string, subjectId: string, type: 'IAT1' | 'IAT2') => {
            let existing = MOCK_INTERNAL_MARKS.filter(m =>
                m.subject_id === subjectId &&
                m.department === dept &&
                m.year === year &&
                m.section === section &&
                m.internalType === type
            );

            if (existing.length === 0) {
                const students = MOCK_USERS.filter(u =>
                    u.role === 'student' &&
                    u.department === dept &&
                    u.year === year &&
                    u.section === section
                );

                const subject = MOCK_SUBJECTS.find(s => s.id === subjectId);

                if (students.length > 0 && subject) {
                    const newEntries = students.map(s => ({
                        id: `im-${type}-${subjectId}-${s.id}`,
                        student_id: s.id,
                        student_name: s.name,
                        reg_no: s.reg_no || '',
                        subject_id: subject.id,
                        subject_code: subject.code,
                        subject_name: subject.name,
                        department: dept,
                        year: year,
                        semester: subject.semester,
                        faculty_id: 'f-1',
                        internalType: type,
                        part_a: [0, 0, 0, 0] as [number, number, number, number],
                        part_b: [0, 0, 0, 0] as number[],
                        part_c_enabled: false,
                        part_c: [0, 0] as [number, number],
                        assignment: 0,
                        seminar: 0,
                        model_exam: 0,
                        attendance_weightage: 0,
                        written_total: 0,
                        written_scaled: 0,
                        activities_total: 0,
                        final_internal: 0,
                        status: 'draft' as InternalMarksStatus,
                        locked_by: null,
                        locked_at: null,
                        approved_by_hod: null,
                        approved_at: null,
                        section: section,
                        final_approved_by: null,
                        final_approved_at: null,
                        frozen_by: null,
                        frozen_at: null,
                        created_at: new Date().toISOString(),
                        updated_at: new Date().toISOString()
                    }));
                    MOCK_INTERNAL_MARKS = [...MOCK_INTERNAL_MARKS, ...newEntries];
                    return newEntries;
                }
            }
            return existing;
        },
        getByStudent: (studentId: string) => MOCK_INTERNAL_MARKS.filter(m => m.student_id === studentId),
        getByFaculty: (facultyId: string) => MOCK_INTERNAL_MARKS.filter(m => m.faculty_id === facultyId),
        getByDepartment: (dept: string) => MOCK_INTERNAL_MARKS.filter(m => m.department === dept),
        update: (id: string, updates: Partial<InternalMarksEntry>, userId: string) => {
            const idx = MOCK_INTERNAL_MARKS.findIndex(m => m.id === id)
            if (idx >= 0) {
                const entry = { ...MOCK_INTERNAL_MARKS[idx], ...updates, updated_at: new Date().toISOString() }
                const computed = computeWritten(entry)
                MOCK_INTERNAL_MARKS[idx] = { ...entry, ...computed }
                mockDb.audit.log('marks_entered', userId, `Updated internal marks for ${entry.student_name} in ${entry.subject_code}`)
                return MOCK_INTERNAL_MARKS[idx]
            }
            return null
        },
        saveBatch: (entries: InternalMarksEntry[], userId: string) => {
            entries.forEach(entry => {
                const idx = MOCK_INTERNAL_MARKS.findIndex(m => m.id === entry.id);
                const computed = computeWritten(entry);
                const finalized = { ...entry, ...computed, updated_at: new Date().toISOString() };
                if (idx >= 0) {
                    MOCK_INTERNAL_MARKS[idx] = finalized;
                } else {
                    MOCK_INTERNAL_MARKS.push(finalized);
                }
            });
            mockDb.audit.log('marks_entered', userId, `Batch saved internal marks for ${entries.length} students`);
        },
        lockBatch: (dept: string, year: number, section: string, subjectId: string, type: 'IAT1' | 'IAT2', userId: string) => {
            MOCK_INTERNAL_MARKS.filter(m =>
                m.subject_id === subjectId &&
                m.department === dept &&
                m.year === year &&
                m.section === section &&
                m.internalType === type &&
                m.status === 'draft'
            ).forEach(m => {
                m.status = 'locked';
                m.locked_by = userId;
                m.locked_at = new Date().toISOString();
            });
            mockDb.audit.log('marks_locked', userId, `Locked ${type} marks for ${dept} Year ${year} ${section}`);
        },
        unlock: (subjectId: string, userId: string) => {
            MOCK_INTERNAL_MARKS.filter(m => m.subject_id === subjectId && m.status === 'locked').forEach(m => {
                m.status = 'draft'
                m.locked_by = null
                m.locked_at = null
                m.updated_at = new Date().toISOString()
            })
            mockDb.audit.log('marks_unlocked', userId, `Unlocked marks for subject ${subjectId}`)
        },
        approve: (subjectId: string, userId: string, level: 'hod' | 'final') => {
            const targetStatus: InternalMarksStatus = level === 'hod' ? 'locked' : 'approved_hod'
            const newStatus: InternalMarksStatus = level === 'hod' ? 'approved_hod' : 'final_approved'
            MOCK_INTERNAL_MARKS.filter(m => m.subject_id === subjectId && m.status === targetStatus).forEach(m => {
                m.status = newStatus
                if (level === 'hod') { m.approved_by_hod = userId; m.approved_at = new Date().toISOString() }
                else { m.final_approved_by = userId; m.final_approved_at = new Date().toISOString() }
                m.updated_at = new Date().toISOString()
            })
            mockDb.audit.log('marks_approved', userId, `Approved marks (${level}) for subject ${subjectId}`)
        },
        freeze: (semester: number, userId: string) => {
            MOCK_INTERNAL_MARKS.filter(m => m.semester === semester && m.status === 'final_approved').forEach(m => {
                m.status = 'frozen'
                m.frozen_by = userId
                m.frozen_at = new Date().toISOString()
                m.updated_at = new Date().toISOString()
            })
            mockDb.audit.log('marks_frozen', userId, `Froze all internal marks for semester ${semester}`)
        },
        getAnalytics: (subjectId?: string, dept?: string) => {
            let marks = MOCK_INTERNAL_MARKS
            if (subjectId) marks = marks.filter(m => m.subject_id === subjectId)
            if (dept) marks = marks.filter(m => m.department === dept)
            if (marks.length === 0) return { avg: 0, topScorer: 'N/A', failPct: 0, count: 0 }
            const avg = Math.round(marks.reduce((a, m) => a + m.final_internal, 0) / marks.length * 10) / 10
            const topEntry = marks.reduce((best, m) => m.final_internal > best.final_internal ? m : best, marks[0])
            const failCount = marks.filter(m => m.final_internal < 50).length
            return {
                avg,
                topScorer: topEntry.student_name,
                topScore: topEntry.final_internal,
                failPct: Math.round((failCount / marks.length) * 100),
                count: marks.length
            }
        },
        getResultsAnalytics: () => [
            { dept: 'CSE', pass: 85, fail: 15, average: 78 },
            { dept: 'ECE', pass: 82, fail: 18, average: 75 },
            { dept: 'MECH', pass: 78, fail: 22, average: 70 },
            { dept: 'CIVIL', pass: 75, fail: 25, average: 68 },
            { dept: 'IT', pass: 88, fail: 12, average: 80 }
        ],
        getAttendanceTrends: () => [
            { week: 'Week 1', avg: 85 },
            { week: 'Week 2', avg: 82 },
            { week: 'Week 3', avg: 88 },
            { week: 'Week 4', avg: 90 },
            { week: 'Week 5', avg: 84 },
            { week: 'Week 6', avg: 86 }
        ]
    },

    hr: {
        getLeaveRequests: (facultyId?: string) => facultyId ? [
            { id: 'lv-1', faculty_id: facultyId, faculty_name: 'Prof. R. Krishnan', department: 'Computer Science', leave_type: 'casual' as LeaveType, from_date: '2024-04-10', to_date: '2024-04-11', days: 2, reason: 'Personal work', status: 'approved' as LeaveStatus, approved_by: 'h-1', created_at: '2024-04-01' }
        ] as LeaveRequest[] : [],
        getWorkload: (facultyId: string) => ({
            faculty_id: facultyId,
            faculty_name: 'Prof. R. Krishnan',
            department: 'Computer Science',
            subjects_assigned: 3,
            weekly_hours: 18,
            classes_per_week: 12,
            additional_duties: ['Class Advisor', 'Lab In-charge']
        }) as FacultyWorkload,
        applyLeave: (data: Partial<LeaveRequest>, userId: string) => {
            mockDb.audit.log('leave_applied', userId, `Applied for ${data.leave_type} leave`);
            return { id: `lv-${Date.now()}`, status: 'pending', ...data } as LeaveRequest;
        }
    },

    lifecycle: {
        getCurrentYear: () => ({
            id: 'ay-2024',
            year_label: '2024-2025',
            start_date: '2024-06-01',
            end_date: '2025-05-31',
            is_current: true,
            semesters: [
                { semester_number: 4, start_date: '2024-01-01', end_date: '2024-05-31', is_active: true, is_frozen: false },
                { semester_number: 5, start_date: '2024-06-01', end_date: '2024-11-30', is_active: false, is_frozen: false }
            ]
        }) as AcademicYear,
        freezeSemester: (semesterId: number, userId: string) => {
            mockDb.audit.log('semester_frozen', userId, `Froze semester ${semesterId}`);
        }
    },

    parents: {
        getConcerns: (_studentId?: string) => [
            { id: 'pc-1', parent_id: 'p-1', student_id: 'u-1', category: 'academic' as const, message: 'Concern about math marks', status: 'pending' as const, created_at: '2024-04-05' }
        ],
        raiseConcern: (data: Partial<ParentConcern>, userId: string) => {
            mockDb.audit.log('notification_sent', userId, `Parent raised concern: ${data.category}`);
            return { id: `pc-${Date.now()}`, status: 'pending', ...data };
        }
    },

    // ─── FEE MANAGEMENT DATA ─────────────────────────────────────────────────────
    fees: {
        getStructures: (semester?: number, dept?: string) => {
            const structures: FeeStructure[] = [
                { id: 'fs-1', academic_year: '2024-2025', semester: 4, department: 'Computer Science', category: 'tuition', amount: 45000, due_date: '2024-02-15' },
                { id: 'fs-2', academic_year: '2024-2025', semester: 4, department: 'Computer Science', category: 'exam', amount: 2500, due_date: '2024-03-10' },
                { id: 'fs-3', academic_year: '2024-2025', semester: 4, department: 'General', category: 'transport', amount: 15000, due_date: '2024-02-15' },
                { id: 'fs-4', academic_year: '2024-2025', semester: 4, department: 'General', category: 'hostel', amount: 35000, due_date: '2024-02-15' },
            ];
            let list = structures;
            if (semester) list = list.filter(f => f.semester === semester);
            if (dept && dept !== 'General') list = list.filter(f => f.department === dept || f.department === 'General');
            return list;
        },
        getPaymentsByStudent: (studentId: string) => {
            const payments: FeePayment[] = [
                { id: 'fp-1', student_id: 'u-1', student_name: 'Arun Kumar', reg_no: '311821104001', department: 'Computer Science', semester: 4, fee_structure_id: 'fs-1', category: 'tuition', amount_due: 45000, amount_paid: 45000, payment_date: '2024-02-10', status: 'paid', transaction_id: 'TXN1001', receipt_no: 'RCPT5001', scholarship_applied: 5000 },
                { id: 'fp-2', student_id: 'u-1', student_name: 'Arun Kumar', reg_no: '311821104001', department: 'Computer Science', semester: 4, fee_structure_id: 'fs-2', category: 'exam', amount_due: 2500, amount_paid: 0, payment_date: null, status: 'pending', transaction_id: null, receipt_no: null, scholarship_applied: 0 },
                { id: 'fp-3', student_id: 'u-2', student_name: 'Priya Sharma', reg_no: '311821104002', department: 'Computer Science', semester: 4, fee_structure_id: 'fs-1', category: 'tuition', amount_due: 45000, amount_paid: 20000, payment_date: '2024-02-12', status: 'partial', transaction_id: 'TXN1002', receipt_no: 'RCPT5002', scholarship_applied: 0 },
            ];
            return payments.filter(p => p.student_id === studentId);
        },
        getAnalytics: () => ({
            totalDue: 5000000,
            totalPaid: 4250000,
            collectionRate: 85,
            pendingCount: 45
        }),
        getAllPayments: () => [
            { id: 'p1', student_id: 's1', student_name: 'Rahul Kumar', reg_no: '311221104001', department: 'Computer Science', semester: 3, fee_structure_id: 'fs1', category: 'tuition' as FeeCategory, amount_due: 45000, amount_paid: 45000, payment_date: '2025-01-15', status: 'paid' as FeePaymentStatus, transaction_id: 'TXN88221', receipt_no: 'RCP001', scholarship_applied: 5000 },
            { id: 'p2', student_id: 's2', student_name: 'Aditi Sharma', reg_no: '311221104002', department: 'Computer Science', semester: 3, fee_structure_id: 'fs1', category: 'tuition' as FeeCategory, amount_due: 45000, amount_paid: 20000, payment_date: '2025-01-20', status: 'partial' as FeePaymentStatus, transaction_id: 'TXN88222', receipt_no: 'RCP002', scholarship_applied: 0 },
        ],
        saveStructure: (structure: FeeStructure) => {
            mockDb.audit.log('fee_modified', 'sa-1', `Updated fee structure for ${structure.category} - ${structure.department}`);
            return structure;
        },
        deleteStructure: (id: string) => {
            mockDb.audit.log('fee_modified', 'sa-1', `Deleted fee structure ${id}`);
        }
    },

    admissions: {
        getEnquiries: () => MOCK_ENQUIRIES,
        getApplications: () => MOCK_APPLICATIONS,

        submitEnquiry: (data: Omit<Enquiry, 'id' | 'status' | 'created_at'>) => {
            const id = `ENQ2026${String(MOCK_ENQUIRIES.length + 1).padStart(4, '0')}`;
            const enquiry: Enquiry = {
                ...data,
                id,
                status: 'pending',
                created_at: new Date().toISOString().split('T')[0]
            };
            MOCK_ENQUIRIES.push(enquiry);
            mockDb.audit.log('enquiry_submitted', 'public', `Enquiry submitted by ${data.full_name}`);
            return id;
        },

        updateEnquiryStatus: (id: string, status: 'approved' | 'rejected', userId: string, reason?: string) => {
            const idx = MOCK_ENQUIRIES.findIndex(e => e.id === id);
            if (idx >= 0) {
                MOCK_ENQUIRIES[idx].status = status;
                if (reason) MOCK_ENQUIRIES[idx].rejection_reason = reason;
                mockDb.audit.log(status === 'approved' ? 'enquiry_approved' : 'enquiry_rejected', userId, `${status === 'approved' ? 'Approved' : 'Rejected'} enquiry ${id}`);
                return true;
            }
            return false;
        },

        submitApplication: (data: Omit<AdmissionApplication, 'id' | 'status' | 'created_at' | 'updated_at'>) => {
            const id = `APP2026${String(MOCK_APPLICATIONS.length + 1).padStart(4, '0')}`;
            const application: AdmissionApplication = {
                ...data,
                id,
                status: 'application_submitted',
                created_at: new Date().toISOString().split('T')[0],
                updated_at: new Date().toISOString().split('T')[0]
            };
            MOCK_APPLICATIONS.push(application);
            mockDb.audit.log('application_submitted', 'public', `Application submitted for enquiry ${data.enquiry_id}`);
            return id;
        },

        updateApplicationStatus: (id: string, status: AdmissionStatus, userId: string, remarks?: string) => {
            const idx = MOCK_APPLICATIONS.findIndex(a => a.id === id);
            if (idx >= 0) {
                MOCK_APPLICATIONS[idx].status = status;
                MOCK_APPLICATIONS[idx].reviewed_by = userId;
                MOCK_APPLICATIONS[idx].remarks = remarks || null;
                MOCK_APPLICATIONS[idx].updated_at = new Date().toISOString().split('T')[0];
                mockDb.audit.log(status === 'application_approved' ? 'application_approved' : 'application_rejected', userId, `${status} application ${id}`);
                return true;
            }
            return false;
        },

        enrollStudent: (appId: string, userId: string) => {
            const app = MOCK_APPLICATIONS.find(a => a.id === appId);
            if (app) {
                app.status = 'admitted';
                const regNo = `31182026${String(MOCK_USERS.length + 1).padStart(3, '0')}`;
                const newUser: User = {
                    id: `u-${Date.now()}`,
                    username: app.email.split('@')[0],
                    email: app.email,
                    name: app.applicant_name,
                    role: 'student',
                    department: app.department_selected,
                    reg_no: regNo,
                    year: 1,
                    section: 'A',
                    mobile: app.mobile,
                    parent_mobile: app.parent_mobile,
                    created_at: new Date().toISOString().split('T')[0]
                };
                MOCK_USERS.push(newUser);
                mockDb.audit.log('student_enrolled', userId, `Enrolled student ${app.applicant_name} as ${regNo}`);
                return newUser;
            }
            return null;
        },

        getStatus: (id: string, mobile?: string) => {
            const app = MOCK_APPLICATIONS.find(a => a.id === id);
            if (app) return { stage: 'application', status: app.status, data: app };

            const enq = MOCK_ENQUIRIES.find(e => e.id === id && (!mobile || e.mobile === mobile));
            if (enq) return { stage: 'enquiry', status: enq.status === 'pending' ? 'enquiry_pending' : (enq.status === 'approved' ? 'enquiry_approved' : 'enquiry_rejected'), data: enq };

            return null;
        },

        getSeatStatus: () => [
            { department: 'Computer Science', total_seats: 120, filled_seats: 115, reserved_seats: 5 },
            { department: 'Electronics', total_seats: 60, filled_seats: 45, reserved_seats: 15 },
        ]
    },

    examination: {
        getExternalMarks: (subjectId?: string) => subjectId ? MOCK_EXTERNAL_MARKS.filter(m => m.subject_id === subjectId) : MOCK_EXTERNAL_MARKS,
        getResultsByStudent: (studentId: string) => MOCK_STUDENT_RESULTS.filter(r => r.student_id === studentId),
        getBacklogsByStudent: (studentId: string) => MOCK_BACKLOGS.filter(b => b.student_id === studentId),

        enterExternalMarks: (id: string, marks: number, userId: string) => {
            const idx = MOCK_EXTERNAL_MARKS.findIndex(m => m.id === id);
            if (idx >= 0) {
                MOCK_EXTERNAL_MARKS[idx].external_marks = marks;
                MOCK_EXTERNAL_MARKS[idx].updated_at = new Date().toISOString();
                mockDb.audit.log('external_marks_entered', userId, `Entered external marks for ${MOCK_EXTERNAL_MARKS[idx].student_name}`);
                return MOCK_EXTERNAL_MARKS[idx];
            }
            return null;
        },

        verifyResults: (subjectId: string, userId: string) => {
            MOCK_EXTERNAL_MARKS.filter(m => m.subject_id === subjectId).forEach(m => {
                m.verified = true;
                m.verified_by = userId;
                m.updated_at = new Date().toISOString();
            });
            mockDb.audit.log('results_verified', userId, `Verified results for subject ${subjectId}`);
        },

        publishResults: (semester: number, userId: string) => {
            MOCK_EXTERNAL_MARKS.filter(m => m.semester === semester && m.verified).forEach(m => {
                m.published = true;
                // In a real system, we would calculate StudentResult here and push to results array
                const internal = MOCK_INTERNAL_MARKS.find(im => im.student_id === m.student_id && im.subject_id === m.subject_id);
                const intScaled = internal ? (internal.final_internal / 100) * 40 : 0;
                const extScaled = (m.external_marks / 100) * 60;
                const total = Math.round(intScaled + extScaled);
                const { grade, gradePoint } = calculateGrade(total);

                MOCK_STUDENT_RESULTS.push({
                    id: `res-${Date.now()}-${m.student_id}`,
                    student_id: m.student_id,
                    student_name: m.student_name,
                    reg_no: m.reg_no,
                    subject_id: m.subject_id,
                    subject_code: m.subject_code,
                    subject_name: m.subject_name,
                    department: m.department,
                    semester: m.semester,
                    internal_marks: Math.round(intScaled),
                    external_marks: Math.round(extScaled),
                    total,
                    grade,
                    grade_point: gradePoint,
                    credits: 3, // Default credits
                    passed: total >= 50
                });
            });
            mockDb.audit.log('results_published', userId, `Published results for semester ${semester}`);
        },

        getRankList: (dept: string, semester: number) => {
            const results = MOCK_STUDENT_RESULTS.filter(r => r.department === dept && r.semester === semester);
            // Calculate total for each student
            const studentTotals: Record<string, { name: string, reg_no: string, total: number, count: number }> = {};
            results.forEach(r => {
                if (!studentTotals[r.student_id]) {
                    studentTotals[r.student_id] = { name: r.student_name, reg_no: r.reg_no, total: 0, count: 0 };
                }
                studentTotals[r.student_id].total += r.total;
                studentTotals[r.student_id].count += 1;
            });

            return Object.values(studentTotals)
                .map(s => ({ ...s, average: Math.round(s.total / s.count) }))
                .sort((a, b) => b.total - a.total);
        }
    }
};
