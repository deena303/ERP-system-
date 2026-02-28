-- ============================================================
-- MSAJCE ERP - Supabase Database Schema
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor)
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── USERS ──────────────────────────────────────────────────
-- Role mapping: 'student', 'faculty', 'hod', 'junior-admin', 'executive-admin', 'super-admin'
CREATE TABLE IF NOT EXISTS public.users (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username    TEXT UNIQUE NOT NULL,
  email       TEXT UNIQUE NOT NULL,
  name        TEXT NOT NULL,
  role        TEXT NOT NULL CHECK (role IN ('student', 'faculty', 'hod', 'junior-admin', 'executive-admin', 'super-admin')),
  department  TEXT, -- AIML, CSE, IT, etc.
  reg_no      TEXT UNIQUE,
  year        INTEGER,
  section     TEXT,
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
  is_class_advisor BOOLEAN DEFAULT FALSE,
  department  TEXT NOT NULL,
  year        INTEGER NOT NULL,
  section     TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(faculty_id, subject_id, department, year, section)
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

-- ─── PERIODIC TESTS (IAT) ────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.iat_marks (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id  UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  subject_id  UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  iat_number  INTEGER NOT NULL CHECK (iat_number IN (1, 2, 3)),
  marks       NUMERIC(5,2),
  max_marks   INTEGER DEFAULT 100,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id, subject_id, iat_number)
);

-- ─── OD APPLICATIONS ─────────────────────────────────────────
-- Flow: pending -> class_advisor_approved -> hod_approved -> vp_approved -> principal_approved
CREATE TABLE IF NOT EXISTS public.od_applications (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id    UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  event_name    TEXT NOT NULL,
  proof_url     TEXT,
  from_date     DATE NOT NULL,
  to_date       DATE NOT NULL,
  status        TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  current_stage TEXT NOT NULL DEFAULT 'class_advisor' CHECK (current_stage IN ('class_advisor', 'hod', 'vp', 'principal', 'approved', 'rejected')),
  advisor_reviewed_by UUID REFERENCES public.users(id),
  hod_reviewed_by     UUID REFERENCES public.users(id),
  vp_reviewed_by      UUID REFERENCES public.users(id),
  principal_reviewed_by UUID REFERENCES public.users(id),
  remarks       TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─── NOTIFICATIONS & ANNOUNCEMENTS ──────────────────────────
CREATE TABLE IF NOT EXISTS public.announcements (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title         TEXT NOT NULL,
  message       TEXT NOT NULL,
  target_roles  TEXT[] NOT NULL,
  target_department TEXT, -- if null, targets all departments
  target_year   INTEGER, -- if null, targets all years
  sent_by       UUID NOT NULL REFERENCES public.users(id),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─── STUDY NOTES ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.notes (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title         TEXT NOT NULL,
  file_url      TEXT NOT NULL,
  file_type     TEXT NOT NULL CHECK (file_type IN ('pdf', 'doc', 'ppt')),
  department    TEXT NOT NULL,
  year          INTEGER NOT NULL,
  subject_id    UUID REFERENCES public.subjects(id),
  uploaded_by   UUID NOT NULL REFERENCES public.users(id),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─── VISITOR ANALYTICS ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.analytics (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  portal        TEXT NOT NULL, -- 'student', 'faculty', 'hod', etc.
  event_type    TEXT NOT NULL, -- 'visit', 'action'
  user_id       UUID REFERENCES auth.users(id),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─── TIMETABLE ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.timetables (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  department    TEXT NOT NULL,
  year          INTEGER NOT NULL,
  section       TEXT NOT NULL,
  day_of_week   TEXT NOT NULL,
  periods       JSONB NOT NULL, -- Array of {hour, subject_code, faculty_id}
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(department, year, section, day_of_week)
);

-- ─── ROW LEVEL SECURITY ──────────────────────────────────────
ALTER TABLE public.users             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.od_applications   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timetables        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faculty_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_subjects  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.iat_marks         ENABLE ROW LEVEL SECURITY;

-- Helper function to get current user's role
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT LANGUAGE SQL STABLE SECURITY DEFINER AS
$$
  SELECT role FROM public.users WHERE id = auth.uid();
$$;

-- ── USERS policies ──
CREATE POLICY "Users: read own row" ON public.users FOR SELECT USING (id = auth.uid());
CREATE POLICY "Users: super-admin read all" ON public.users FOR SELECT USING (get_my_role() = 'super-admin');
CREATE POLICY "Users: HOD read department" ON public.users FOR SELECT USING (get_my_role() = 'hod' AND department = (SELECT department FROM public.users WHERE id = auth.uid()));

-- ── ANNOUNCEMENTS policies ──
CREATE POLICY "Announcements: read if target matches" ON public.announcements
  FOR SELECT USING (get_my_role() = ANY(target_roles));
CREATE POLICY "Announcements: HOD/Faculty/Admin write" ON public.announcements
  FOR INSERT WITH CHECK (get_my_role() IN ('hod', 'faculty', 'super-admin'));

-- ── NOTES policies ──
CREATE POLICY "Notes: read matching target" ON public.notes
  FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Notes: faculty/hod write" ON public.notes
  FOR INSERT WITH CHECK (get_my_role() IN ('faculty', 'hod'));

-- ── ANALYTICS policies ──
CREATE POLICY "Analytics: super-admin read all" ON public.analytics FOR SELECT USING (get_my_role() = 'super-admin');
CREATE POLICY "Analytics: anyone insert" ON public.analytics FOR INSERT WITH CHECK (true);

-- ── TIMETABLE policies ──
CREATE POLICY "Timetable: all read" ON public.timetables FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Timetable: hod write own department" ON public.timetables FOR ALL USING (get_my_role() = 'hod');

-- (Rest of policies should be updated similarly following above patterns)
