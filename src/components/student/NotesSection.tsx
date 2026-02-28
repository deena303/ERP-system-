import React, { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

interface Note {
    id: string
    subject: string
    fileName: string
    uploadedAt: string
}

const NotesSection: React.FC = () => {
    const { session } = useAuth()
    const [notes, setNotes] = useState<Note[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        // Placeholder API call pattern
        const fetchNotes = () => {
            setIsLoading(true)
            setTimeout(() => {
                setNotes([])
                setIsLoading(false)
            }, 600)
        }
        fetchNotes()
    }, [])

    const downloadFile = (noteId: string, fileName: string) => {
        // Placeholder download API call
        toast.success(`Starting download: ${fileName}`)
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-12 text-slate-400">
                <i className="fas fa-circle-notch fa-spin text-3xl"></i>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="page-header">
                <h1>Class Notes</h1>
                <p>Access study materials distributed by your faculty</p>
            </div>

            {notes.length === 0 ? (
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-16 text-center bg-slate-50 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-msajce-mint opacity-20 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-400 opacity-20 rounded-full -ml-16 -mb-16 blur-2xl"></div>

                    <div className="relative z-10 flex flex-col items-center">
                        <div className="w-20 h-20 bg-white rounded-full shadow-sm flex items-center justify-center mb-6">
                            <i className="fas fa-folder-open text-4xl text-slate-300 transform group-hover:scale-110 transition-transform"></i>
                        </div>
                        <h3 className="text-xl font-bold text-slate-700 mb-2">No Notes Available</h3>
                        <p className="text-sm font-semibold text-slate-500 max-w-sm">
                            Data will appear here once available. Faculty members will upload materials for your registered courses.
                        </p>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {notes.map(note => (
                        <div key={note.id} className="erp-card overflow-hidden group hover:shadow-lg transition-all border-none shadow-sm relative">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-msajce-mint/20 to-transparent rounded-bl-full pointer-events-none"></div>
                            <div className="p-6">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center flex-shrink-0">
                                        <i className="fas fa-file-pdf text-xl text-orange-500"></i>
                                    </div>
                                    <span className="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full">{note.uploadedAt}</span>
                                </div>
                                <h3 className="font-bold text-lg text-slate-800 mb-1 truncate">{note.subject}</h3>
                                <p className="text-sm font-medium text-slate-500 mb-6 truncate">{note.fileName}</p>

                                <button
                                    className="w-full erp-btn-ghost bg-slate-50 hover:bg-msajce-mint hover:text-msajce-dark border border-slate-100 font-semibold py-2.5 rounded-xl transition-colors group-hover:border-msajce-mint"
                                    onClick={() => downloadFile(note.id, note.fileName)}
                                >
                                    <i className="fas fa-cloud-download-alt mr-2"></i> Download File
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default NotesSection
