import { ReactNode } from 'react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import InstitutionalBanner from './InstitutionalBanner'

interface DashboardLayoutProps {
  children: ReactNode
  activeSection: string
  onNavigate: (sectionId: string) => void
  activeMode?: 'native' | 'faculty'
  onModeChange?: (mode: 'native' | 'faculty') => void
}

export default function DashboardLayout({ children, activeSection, onNavigate, activeMode, onModeChange }: DashboardLayoutProps) {
  return (
    <div className="flex flex-col h-screen overflow-hidden bg-msajce-grey">
      {/* 1. Full-Width Institutional Banner */}
      <InstitutionalBanner />

      {/* 2. ERP Topbar (Dark Green) */}
      <Topbar />

      {/* 3. Sidebar + Main Content */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          activeSection={activeSection}
          onNavigate={onNavigate}
          activeMode={activeMode}
          onModeChange={onModeChange}
        />
        <main className="flex-1 overflow-y-auto bg-msajce-grey">
          <div className="p-6 max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
