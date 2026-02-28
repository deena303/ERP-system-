import { useState } from 'react'
import DashboardLayout from '../components/layout/DashboardLayout'
import ParentPortalSection from '../components/shared/ParentPortalSection'

export default function ParentPage() {
    const [activeSection, setActiveSection] = useState('dashboard')

    const renderSection = () => {
        switch (activeSection) {
            case 'dashboard':
            default:
                return <ParentPortalSection />
        }
    }

    return (
        <DashboardLayout activeSection={activeSection} onNavigate={setActiveSection}>
            {renderSection()}
        </DashboardLayout>
    )
}
