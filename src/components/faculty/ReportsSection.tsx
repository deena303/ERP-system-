import { useState } from 'react'
import { mockDb } from '../../data/mockData'
import { useAuth } from '../../context/AuthContext'


export default function ReportsSection() {
    const { session } = useAuth()

    const subjects = mockDb.subjects.getAll()
    const portions = mockDb.portion.getAll()

    const [selectedSubj, setSelectedSubj] = useState(subjects[0]?.id)

    const generatePDF = () => {
        const subject = subjects.find(s => s.id === selectedSubj)
        const portion = portions.find(p => p.subject_id === selectedSubj)
        if (!subject || !portion) return

        import('../../lib/reportGenerator').then(({ generateStandardReport }) => {
            generateStandardReport({
                title: 'Subject-wise Syllabus Completion Report',
                subtitle: `${subject.code} - ${subject.name}`,
                generatedBy: session?.user?.name || 'Faculty',
                filename: `Syllabus_Report_${subject.code}`,
                headers: ['Metric', 'Value'],
                data: [
                    ['Subject Code', subject.code],
                    ['Subject Name', subject.name],
                    ['Department', subject.department],
                    ['Total Units', portion.total_units.toString()],
                    ['Units Completed', portion.units_completed.toString()],
                    ['Completion Percentage', `${portion.percentage}%`],
                    ['Status', portion.percentage === 100 ? 'COMPLETED' : 'IN PROGRESS'],
                    ['Remaining Topics', portion.topics_remaining || 'None']
                ]
            })
        })
    }

    return (
        <div>
            <div className="page-header">
                <h1>Report Generation</h1>
                <p>Generate and download end-of-semester faculty reports</p>
            </div>

            <div className="erp-card p-6 max-w-2xl">
                <div className="mb-6">
                    <label className="erp-label">Select Subject</label>
                    <select
                        className="erp-input w-full"
                        value={selectedSubj}
                        onChange={e => setSelectedSubj(e.target.value)}
                    >
                        {subjects.map(s => (
                            <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
                        ))}
                    </select>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 mb-6 text-sm text-slate-600">
                    <h4 className="font-bold text-msajce-dark mb-2">Report Contents:</h4>
                    <ul className="list-disc list-inside space-y-1">
                        <li>Faculty and Subject details</li>
                        <li>Total working hours and completed hours</li>
                        <li>Syllabus completion percentage</li>
                        <li>Remaining topics</li>
                        <li>Official timestamp and document header</li>
                    </ul>
                </div>

                <button onClick={generatePDF} className="erp-btn-primary w-full justify-center">
                    <i className="fas fa-file-pdf mr-2"></i> Download PDF Report
                </button>
            </div>
        </div>
    )
}
