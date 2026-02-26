-- ============================================================
-- MSAJCE ERP - Supabase Database Schema
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor)
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── USERS ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.users (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username    TEXT UNIQUE NOT NULL,
  name        TEXT NOT NULL,
  role        TEXT NOT NULL CHECK (role IN ('student', 'faculty', 'hod', 'principal', 'developer')),
  department  TEXT,
  reg_no      TEXT UNIQUE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── SUBJECTS ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.subjects (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code        TEXT UNIQUE NOT NULL,
  name        TEXT NOT NULL,
  department  TEXT NOT NULL,
  semester    INTEGER NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── FACULTY ASSIGNMENTS ────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.faculty_assignments (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  faculty_id  UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  subject_id  UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(faculty_id, subject_id)
);

-- ─── STUDENT-SUBJECT ENROLLMENT ─────────────────────────────
CREATE TABLE IF NOT EXISTS public.student_subjects (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id  UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  subject_id  UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id, subject_id)
);

-- ─── ATTENDANCE ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.attendance (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id  UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  subject_id  UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  date        DATE NOT NULL,
  status      TEXT NOT NULL CHECK (status IN ('present', 'absent', 'od')),
  marked_by   UUID NOT NULL REFERENCES public.users(id),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id, subject_id, date)
);

-- ─── OD APPLICATIONS ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.od_applications (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id    UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  event_name    TEXT NOT NULL,
  proof_url     TEXT,
  from_date     DATE NOT NULL,
  to_date       DATE NOT NULL,
  status        TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by   UUID REFERENCES public.users(id),
  remarks       TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─── NOTIFICATIONS ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.notifications (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title         TEXT NOT NULL,
  message       TEXT NOT NULL,
  target_roles  TEXT[] NOT NULL,
  sent_by       UUID NOT NULL REFERENCES public.users(id),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─── ATTENDANCE SUMMARY VIEW ─────────────────────────────────
CREATE OR REPLACE VIEW public.attendance_summary AS
SELECT
  a.student_id,
  a.subject_id,
  s.code  AS subject_code,
  s.name  AS subject_name,
  COUNT(*)                                               AS total_count,
  COUNT(*) FILTER (WHERE a.status = 'present')          AS present_count,
  COUNT(*) FILTER (WHERE a.status = 'od')               AS od_count,
  COUNT(*) FILTER (WHERE a.status = 'absent')           AS absent_count
FROM public.attendance a
JOIN public.subjects s ON s.id = a.subject_id
GROUP BY a.student_id, a.subject_id, s.code, s.name;

-- ─── ROW LEVEL SECURITY ──────────────────────────────────────
ALTER TABLE public.users             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.od_applications   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faculty_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_subjects  ENABLE ROW LEVEL SECURITY;

-- Helper function to get current user's role
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT LANGUAGE SQL STABLE SECURITY DEFINER AS
$$
  SELECT role FROM public.users WHERE id = auth.uid();
$$;

-- ── USERS policies ──
CREATE POLICY "Users: read own row" ON public.users
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "Users: HOD/Principal/Developer read all" ON public.users
  FOR SELECT USING (get_my_role() IN ('hod', 'principal', 'developer'));

CREATE POLICY "Users: insert own profile" ON public.users
  FOR INSERT WITH CHECK (id = auth.uid());

-- ── SUBJECTS policies ──
CREATE POLICY "Subjects: all authenticated can read" ON public.subjects
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Subjects: only developer/hod can write" ON public.subjects
  FOR ALL USING (get_my_role() IN ('developer', 'hod'));

-- ── ATTENDANCE policies ──
CREATE POLICY "Attendance: students read own" ON public.attendance
  FOR SELECT USING (student_id = auth.uid());

CREATE POLICY "Attendance: faculty/hod/principal/developer read all" ON public.attendance
  FOR SELECT USING (get_my_role() IN ('faculty', 'hod', 'principal', 'developer'));

CREATE POLICY "Attendance: faculty can insert/update" ON public.attendance
  FOR INSERT WITH CHECK (get_my_role() = 'faculty' AND marked_by = auth.uid());

CREATE POLICY "Attendance: faculty can update own marks" ON public.attendance
  FOR UPDATE USING (marked_by = auth.uid() AND get_my_role() = 'faculty');

-- ── ATTENDANCE_SUMMARY view policy (via underlying table policies)

-- ── OD APPLICATIONS policies ──
CREATE POLICY "OD: students read own" ON public.od_applications
  FOR SELECT USING (student_id = auth.uid());

CREATE POLICY "OD: students insert own" ON public.od_applications
  FOR INSERT WITH CHECK (student_id = auth.uid() AND get_my_role() = 'student');

CREATE POLICY "OD: hod/principal read all" ON public.od_applications
  FOR SELECT USING (get_my_role() IN ('hod', 'principal', 'developer'));

CREATE POLICY "OD: hod can update status" ON public.od_applications
  FOR UPDATE USING (get_my_role() IN ('hod', 'principal'));

-- ── NOTIFICATIONS policies ──
CREATE POLICY "Notifications: read if role matches" ON public.notifications
  FOR SELECT USING (get_my_role() = ANY(target_roles));

CREATE POLICY "Notifications: principal/hod can insert" ON public.notifications
  FOR INSERT WITH CHECK (get_my_role() IN ('principal', 'hod') AND sent_by = auth.uid());

-- ── FACULTY ASSIGNMENTS policies ──
CREATE POLICY "FA: read all authenticated" ON public.faculty_assignments
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "FA: hod/developer write" ON public.faculty_assignments
  FOR ALL USING (get_my_role() IN ('hod', 'developer'));

-- ── STUDENT SUBJECTS policies ──
CREATE POLICY "SS: students read own" ON public.student_subjects
  FOR SELECT USING (student_id = auth.uid());

CREATE POLICY "SS: hod/developer read all" ON public.student_subjects
  FOR SELECT USING (get_my_role() IN ('hod', 'developer', 'faculty', 'principal'));

CREATE POLICY "SS: hod/developer write" ON public.student_subjects
  FOR ALL USING (get_my_role() IN ('hod', 'developer'));

-- ─── STORAGE BUCKETS ─────────────────────────────────────────
-- Run in Supabase Dashboard → Storage → Create Bucket: "erp-files" (public)

-- ─── SEED DATA (Demo) ────────────────────────────────────────
-- After creating auth users via Supabase Auth, insert profiles:
-- INSERT INTO public.users (id, username, name, role, department, reg_no)
-- VALUES
--   ('<auth-user-uuid-1>', '311521104001', 'Arun Kumar', 'student', 'CSE', '311521104001'),
--   ('<auth-user-uuid-2>', 'faculty01', 'Dr. Ramesh Kumar', 'faculty', 'CSE', NULL),
--   ('<auth-user-uuid-3>', 'hod_cse', 'Prof. S. Lakshmi', 'hod', 'CSE', NULL),
--   ('<auth-user-uuid-4>', 'principal', 'Dr. A. Rahman', 'principal', NULL, NULL);

-- INSERT INTO public.subjects (code, name, department, semester) VALUES
--   ('CS3491', 'Artificial Intelligence & Machine Learning', 'CSE', 4),
--   ('CS3492', 'Database Management Systems', 'CSE', 4),
--   ('CS3451', 'Introduction to Operating Systems', 'CSE', 4),
--   ('MA3354', 'Discrete Mathematics', 'CSE', 4),
--   ('CS3401', 'Algorithms', 'CSE', 4),
--   ('GE3451', 'Environmental Sciences', 'CSE', 4);
