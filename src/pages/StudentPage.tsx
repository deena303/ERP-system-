import { useState } from 'react'
import DashboardLayout from '../components/layout/DashboardLayout'
import StudentDashboard from '../components/student/StudentDashboard'
import AttendanceSection from '../components/student/AttendanceSection'
import NotificationsSection from '../components/student/NotificationsSection'
import TimetableSection from '../components/student/TimetableSection'
import PortionSection from '../components/student/PortionSection'
import SingleODSection from '../components/student/SingleODSection'
import InternalMarksSection from '../components/shared/InternalMarksSection'
import ExaminationSection from '../components/shared/ExaminationSection'
import FeeManagementSection from '../components/shared/FeeManagementSection'
import NotesSection from '../components/student/NotesSection'

export default function StudentPage() {
  const [activeSection, setActiveSection] = useState('dashboard')

  const renderSection = () => {
    switch (activeSection) {
      case 'dashboard': return <StudentDashboard onNavigate={setActiveSection} />
      case 'attendance': return <AttendanceSection />
      case 'timetable': return <TimetableSection />
      case 'portion': return <PortionSection />
      case 'internalMarks': return <InternalMarksSection userRole="student" />
      case 'results': return <ExaminationSection userRole="student" />
      case 'fees': return <FeeManagementSection userRole="student" />
      case 'singleOD': return <SingleODSection />
      case 'notes': return <NotesSection />
      case 'notifications': return <NotificationsSection />
      default: return <StudentDashboard onNavigate={setActiveSection} />
    }
  }

  return (
    <DashboardLayout activeSection={activeSection} onNavigate={setActiveSection}>
      {renderSection()}
    </DashboardLayout>
  )
}
