import { useState } from 'react'
import { jsPDF } from 'jspdf'
import 'jspdf-autotable'
import toast from 'react-hot-toast'
import clsx from 'clsx'

interface ReportsEngineProps {
    userRole: string
}

export default function ReportsEngine({ userRole }: ReportsEngineProps) {
    const [generating, setGenerating] = useState<string | null>(null)

    const handleExport = (type: 'pdf' | 'excel', reportName: string) => {
        setGenerating(reportName)

        toast.promise(
            new Promise((resolve) => setTimeout(resolve, 2000)),
            {
                loading: `Generating ${reportName} ${type.toUpperCase()}...`,
                success: `${reportName} exported successfully.`,
                error: 'Export failed.'
            }
        ).finally(() => setGenerating(null))

        // Basic PDF generation logic for demonstration
        if (type === 'pdf') {
            const doc = new jsPDF()
            doc.setFontSize(20)
            doc.text('MSAJCE ERP - Institutional Report', 20, 20)
            doc.setFontSize(10)
            doc.text(`Report: ${reportName}`, 20, 30)
            doc.text(`Generated on: ${new Date().toLocaleString()}`, 20, 35)
            doc.text(`Role: ${userRole}`, 20, 40)

            // doc.autoTable({ ... }) would go here in a real implementation

            doc.save(`${reportName.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}.pdf`)
        }
    }

    const availableReports = [
        { name: 'Semester Results Summary', category: 'Academic', roles: ['hod', 'executive-admin', 'super-admin'] },
        { name: 'Departmental Attendance', category: 'Academic', roles: ['hod', 'executive-admin', 'super-admin', 'faculty'] },
        { name: 'Revenue Collection Report', category: 'Financial', roles: ['executive-admin', 'super-admin'] },
        { name: 'Seat Allocation Status', category: 'Admission', roles: ['executive-admin', 'super-admin'] },
        { name: 'Faculty Leave Analysis', category: 'HR', roles: ['hod', 'executive-admin', 'super-admin'] },
        { name: 'Audit Log Export', category: 'Security', roles: ['super-admin'] },
    ].filter(r => r.roles.includes(userRole))

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="page-header mb-6">
                <h1 className="text-2xl font-black text-slate-800">Reports Engine</h1>
                <p className="text-slate-500">Export high-fidelity institutional data to PDF and Excel formats</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {availableReports.map((report) => (
                    <div key={report.name} className="erp-card p-6 flex flex-col justify-between hover:shadow-lg transition-shadow border-slate-100">
                        <div>
                            <span className={clsx(
                                "px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider",
                                report.category === 'Academic' ? "bg-blue-100 text-blue-700" :
                                    report.category === 'Financial' ? "bg-amber-100 text-amber-700" :
                                        report.category === 'Security' ? "bg-red-100 text-red-700" : "bg-purple-100 text-purple-700"
                            )}>
                                {report.category}
                            </span>
                            <h3 className="text-base font-bold text-slate-800 mt-2 mb-1">{report.name}</h3>
                            <p className="text-xs text-slate-400 mb-6">Comprehensive {report.category.toLowerCase()} data snapshot</p>
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={() => handleExport('pdf', report.name)}
                                disabled={generating !== null}
                                className="flex-1 erp-btn-primary py-2 text-xs flex items-center justify-center gap-2"
                            >
                                <i className="fas fa-file-pdf"></i> PDF
                            </button>
                            <button
                                onClick={() => handleExport('excel', report.name)}
                                disabled={generating !== null}
                                className="flex-1 erp-btn-ghost py-2 text-xs flex items-center justify-center gap-2"
                            >
                                <i className="fas fa-file-excel"></i> Excel
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {availableReports.length === 0 && (
                <div className="erp-card p-12 text-center bg-slate-50 border-dashed border-slate-200">
                    <i className="fas fa-file-invoice text-4xl text-slate-200 mb-4"></i>
                    <p className="text-sm font-bold text-slate-400">No reports available for your permission level</p>
                </div>
            )}
        </div>
    )
}
