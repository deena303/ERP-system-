# MSAJCE ERP – React + Supabase

Production-grade Attendance & Administration Portal for **Mohamed Sathak A.J College of Engineering**, built with React 18, TypeScript, Tailwind CSS, and Supabase.

---

## 🏗 Project Structure

```
msajce-erp/
├── supabase/
│   └── schema.sql                  ← Full DB schema, RLS policies, views
├── src/
│   ├── main.tsx                    ← React entry point
│   ├── App.tsx                     ← Route definitions + Auth guards
│   ├── index.css                   ← Tailwind + global component styles
│   │
│   ├── types/
│   │   └── database.ts             ← Full TypeScript types for Supabase
│   │
│   ├── lib/
│   │   └── supabase.ts             ← Supabase client (typed)
│   │
│   ├── context/
│   │   └── AuthContext.tsx         ← Auth state (login, logout, session)
│   │
│   ├── hooks/
│   │   ├── useAttendance.ts        ← Fetch + compute attendance data
│   │   ├── useNotifications.ts     ← Real-time notifications
│   │   ├── useOdApplications.ts    ← OD CRUD operations
│   │   └── useStats.ts             ← HOD/Principal dashboard stats
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── DashboardLayout.tsx ← Shell: Sidebar + Topbar + Content
│   │   │   ├── Sidebar.tsx         ← Role-based collapsible nav
│   │   │   ├── Topbar.tsx          ← Breadcrumb + Notif bell + Profile
│   │   │   └── InstitutionalHeader.tsx ← College banner (Layer 1)
│   │   │
│   │   ├── ui/
│   │   │   ├── StatCard.tsx        ← Metric cards + grid wrapper
│   │   │   ├── AttendanceBadge.tsx ← Badges, progress bars
│   │   │   ├── Loader.tsx          ← Spinner components
│   │   │   └── EmptyState.tsx      ← Empty state display
│   │   │
│   │   ├── auth/
│   │   │   └── LoginPage.tsx       ← Login form (all roles)
│   │   │
│   │   ├── student/
│   │   │   ├── StudentDashboard.tsx
│   │   │   ├── AttendanceSection.tsx
│   │   │   ├── OdSection.tsx
│   │   │   ├── NotificationsSection.tsx
│   │   │   └── ProfileSection.tsx
│   │   │
│   │   ├── hod/
│   │   │   └── HODPortal.tsx       ← Dashboard, StudentData, OdApprovals, Monitoring
│   │   │
│   │   ├── principal/
│   │   │   └── PrincipalPortal.tsx ← Dashboard, GlobalMonitoring, Broadcast
│   │   │
│   │   └── developer/
│   │       └── DeveloperPortal.tsx ← System Console, Logs
│   │
│   └── pages/
│       ├── StudentPage.tsx
│       ├── HODPage.tsx
│       ├── PrincipalPage.tsx
│       └── DeveloperPage.tsx
│
├── index.html
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
├── package.json
└── .env.example
```

---

## 🚀 Quick Start

### 1. Clone & Install
```bash
cd msajce-erp
npm install
```

### 2. Set up Supabase
1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run `supabase/schema.sql`
3. Go to **Storage** → Create bucket named `erp-files` (set to **Public**)
4. Copy your project URL and anon key

### 3. Configure Environment
```bash
cp .env.example .env
```
Edit `.env`:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Create Test Users
In Supabase **Authentication → Users**, create users with emails like:
- `311521104001@msajce.erp` (password: `student123`) → role: student
- `faculty01@msajce.erp` (password: `faculty123`) → role: faculty
- `hod_cse@msajce.erp` (password: `hod123`) → role: hod
- `principal@msajce.erp` (password: `principal123`) → role: principal

Then in **SQL Editor**:
```sql
INSERT INTO public.users (id, username, name, role, department, reg_no)
VALUES ('<uuid-from-auth>', '311521104001', 'Arun Kumar', 'student', 'CSE', '311521104001');
```

### 5. Run Development Server
```bash
npm run dev
```

Open: [http://localhost:5173](http://localhost:5173)

---

## 🔐 Role-Based Access

| Role | Features |
|------|----------|
| **Student** | View attendance, apply OD, notifications, profile |
| **Faculty** | Mark attendance, view OD requests, modify attendance |
| **HOD** | Upload student data, monitor attendance, approve ODs, reports |
| **Principal** | Institutional dashboard, global monitoring, broadcast messages |
| **Developer** | System console, logs, analytics, read-only data view |

---

## 🗄 Key Supabase Features Used

- **Auth** – Email/password with role-based user profiles
- **PostgreSQL** – Relational schema with FK constraints
- **Row Level Security (RLS)** – Per-role data access policies
- **Views** – `attendance_summary` computed view for fast queries
- **Storage** – OD proof uploads + student Excel files
- **Realtime** – Live notification updates via `postgres_changes`

---

## 🏗 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript |
| Routing | React Router v6 |
| Styling | Tailwind CSS v3 |
| Backend | Supabase (PostgreSQL + Auth + Storage + Realtime) |
| Build | Vite 5 |
| Charts | Recharts |
| Notifications | react-hot-toast |
| Date Utils | date-fns |
| Icons | FontAwesome 6 |

---

## 🚢 Production Build

```bash
npm run build
# Output: dist/
```

Deploy `dist/` to any static host (Vercel, Netlify, Cloudflare Pages).

**Vercel** (recommended):
```bash
npx vercel --prod
```
Add env vars in Vercel dashboard.

---

## 📋 Academic Calendar (Even Semester 2025–26)

| Month | Working Days |
|-------|-------------|
| February 2026 | 23 |
| March 2026 | 23 |
| April 2026 | 24 |
| May 2026 | 21 |
| June 2026 | End-Sem Exams |

*Based on MSAJCE official tentative academic calendar.*

---

© 2025 Mohamed Sathak A.J College of Engineering · Sathak – Chennai · 603 103
