import type { User, Subject, AttendanceSummary, UserRole, PortionTracking, TimetableEntry, Notification, AuditLogEntry, AuditAction, CoursePlan, TimetablePeriod, ODRequest, ODStage, Announcement, PlanningUnit } from '../types/database';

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
    { id: 'n-3', title: 'Attendance Shortage Alert', message: 'Students with attendance below 75% must meet their Class Advisor immediately.', target_roles: ['student'], sent_by: 'h-1', created_at: '2024-03-15' },
    { id: 'n-4', title: 'Workshop on Cloud Computing', message: 'A two-day workshop on cloud computing will be held on April 5–6 in Lab 4.', target_roles: ['student', 'faculty'], sent_by: 'h-1', created_at: '2024-03-10' },
    { id: 'n-5', title: 'Internal Assessment Schedule', message: 'Internal assessments for Semester IV will be conducted from March 28 to April 2.', target_roles: ['student', 'faculty', 'hod'], sent_by: 'ea-1', created_at: '2024-03-08' },
];

// ─── OD REQUESTS ─────────────────────────────────────────────────────────────
export let MOCK_OD_REQUESTS: ODRequest[] = [
    {
        id: 'od-1', student_id: 'u-1', student_name: 'Arun Kumar', reg_no: '311821104001', department: 'Computer Science', year: 3,
        event_name: 'Hackathon 2024', from_date: '2024-03-25', to_date: '2024-03-26', proof_url: null,
        status: 'pending', current_stage: 'class_advisor', rejection_reason: null, approved_by: [], created_at: '2024-03-20'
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
    { id: 'al-4', action: 'portion_updated', user_id: 'f-2', user_name: 'Prof. S. Lakshmi', user_role: 'faculty', timestamp: new Date(Date.now() - 86400000).toISOString(), details: 'Updated portion for CS8502 - Unit 4 Virtualization', previous_value: '2 hrs completed', new_value: '4 hrs completed' },
    { id: 'al-5', action: 'notification_sent', user_id: 'ea-1', user_name: 'Dr. M. Rajkumar', user_role: 'executive-admin', timestamp: new Date(Date.now() - 172800000).toISOString(), details: 'Sent broadcast: Semester Exam Schedule Published', previous_value: null, new_value: 'Target: student, faculty' },
];

// ─── DEPARTMENT STATS ─────────────────────────────────────────────────────────
export const DEPT_STATS = [
    { dept: 'Computer Science (CSE)', students: 480, avgAttendance: 82.3, performance: 78 },
    { dept: 'Electronics (ECE)', students: 240, avgAttendance: 79.5, performance: 76 },
    { dept: 'Mechanical (MECH)', students: 180, avgAttendance: 81.0, performance: 74 },
    { dept: 'Electrical (EEE)', students: 120, avgAttendance: 84.1, performance: 80 },
];

// ─── MOCK DB ─────────────────────────────────────────────────────────────────
let auditIdCounter = MOCK_AUDIT_LOGS.length + 1;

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
        getDeptStats: () => DEPT_STATS,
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
                            message: `Your OD for ${od.event_name} has been fully approved.`,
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
};
