import React, { useState } from 'react';
import { mockDb } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const StudentUploadSection: React.FC = () => {
    const { session } = useAuth();
    const [uploadMode, setUploadMode] = useState<'paste' | 'file'>('paste');
    const [pasteData, setPasteData] = useState('');
    const [year, setYear] = useState(1);
    const [section, setSection] = useState('A');
    const [isProcessing, setIsProcessing] = useState(false);

    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [previewData, setPreviewData] = useState<any[]>([]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setUploadedFile(e.target.files[0]);
            // Mock preview data
            setPreviewData([
                { reg_no: '311821104001', name: 'John Doe', department: session?.user?.department || 'Computer Science' },
                { reg_no: '311821104002', name: 'Jane Smith', department: session?.user?.department || 'Computer Science' }
            ]);
        }
    };

    const handleStudentUpload = () => {
        if (uploadMode === 'paste' && !pasteData) {
            toast.error('Please paste student data');
            return;
        }
        if (uploadMode === 'file' && !uploadedFile) {
            toast.error('Please select a file');
            return;
        }

        setIsProcessing(true);
        setTimeout(() => {
            // Placeholder API fetch/create call
            toast.success('Successfully uploaded students!');
            setPasteData('');
            setUploadedFile(null);
            setPreviewData([]);
            setIsProcessing(false);

            // Dispatch a custom event to notify HODPage/Sidebar that students are available
            window.dispatchEvent(new Event('studentsUploaded'));
        }, 1200);
    };

    return (
        <div className="space-y-6">
            <div className="page-header">
                <h1>Student Data Upload</h1>
                <p>Import students to your department via Excel or Batch Paste</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="erp-card p-6 md:col-span-2">
                    <div className="flex gap-4 mb-6 p-1 bg-slate-100 rounded-xl">
                        <button
                            onClick={() => setUploadMode('paste')}
                            className={`flex-1 py-2 px-4 rounded-lg font-bold text-sm transition-all ${uploadMode === 'paste' ? 'bg-white text-msajce-dark shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            <i className="fas fa-paste mr-2"></i> Paste from Excel
                        </button>
                        <button
                            onClick={() => setUploadMode('file')}
                            className={`flex-1 py-2 px-4 rounded-lg font-bold text-sm transition-all ${uploadMode === 'file' ? 'bg-white text-msajce-dark shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            <i className="fas fa-file-excel mr-2"></i> Upload XLSX
                        </button>
                    </div>

                    {uploadMode === 'paste' ? (
                        <div className="space-y-4">
                            <div className="flex justify-between items-center text-sm font-semibold text-slate-500">
                                <span>Format: RegNo, Name, Mobile (Optional), ParentMobile (Optional)</span>
                                <span>Copy from Excel & Paste below</span>
                            </div>
                            <textarea
                                className="erp-input w-full h-80 font-mono text-sm leading-relaxed"
                                placeholder="311821104001	John Doe	9876543210	9876543211&#10;311821104002	Jane Smith	9876543212	9876543213"
                                value={pasteData}
                                onChange={(e) => setPasteData(e.target.value)}
                            />
                        </div>
                    ) : (
                        <div className="border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center hover:border-msajce-mint/50 transition-colors bg-slate-50">
                            <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-4">
                                <i className="fas fa-file-excel text-3xl text-green-600"></i>
                            </div>
                            <h3 className="text-lg font-bold text-slate-800">Select Excel File</h3>
                            <p className="text-slate-500 text-sm mb-6">Support .xlsx files</p>
                            <input type="file" id="file-upload" className="hidden" accept=".xlsx" onChange={handleFileChange} />

                            {!uploadedFile ? (
                                <label htmlFor="file-upload" className="erp-btn-primary cursor-pointer inline-flex items-center">
                                    <i className="fas fa-search mr-2"></i> Browse Computer
                                </label>
                            ) : (
                                <div className="text-sm font-semibold text-slate-700">
                                    <i className="fas fa-file-excel mr-2 text-green-600"></i> {uploadedFile.name}
                                </div>
                            )}

                            {previewData.length > 0 && (
                                <div className="mt-8 text-left">
                                    <p className="text-xs font-bold text-slate-500 mb-2 uppercase">Preview Data</p>
                                    <table className="erp-table m-0">
                                        <thead><tr><th>Reg No</th><th>Name</th><th>Department</th></tr></thead>
                                        <tbody>
                                            {previewData.map((r, i) => (
                                                <tr key={i}>
                                                    <td className="font-mono text-xs">{r.reg_no}</td>
                                                    <td className="font-bold text-slate-800">{r.name}</td>
                                                    <td>{r.department}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="mt-6 flex justify-end">
                        <button
                            className="erp-btn-primary h-12 px-8"
                            onClick={handleStudentUpload}
                            disabled={isProcessing}
                        >
                            {isProcessing ? (
                                <><i className="fas fa-circle-notch fa-spin mr-2"></i> Processing...</>
                            ) : (
                                <><i className="fas fa-cloud-upload-alt mr-2"></i> Upload Students</>
                            )}
                        </button>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="erp-card p-6">
                        <h3 className="text-sm font-black text-msajce-dark uppercase tracking-widest mb-4">Target Destination</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="erp-label">Department</label>
                                <input className="erp-input w-full bg-slate-50" value={session?.user?.department || ''} readOnly />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="erp-label">Year</label>
                                    <select className="erp-input w-full" value={year} onChange={(e) => setYear(Number(e.target.value))}>
                                        <option value={1}>Year 1</option>
                                        <option value={2}>Year 2</option>
                                        <option value={3}>Year 3</option>
                                        <option value={4}>Year 4</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="erp-label">Section</label>
                                    <select className="erp-input w-full" value={section} onChange={(e) => setSection(e.target.value)}>
                                        <option value="A">Section A</option>
                                        <option value="B">Section B</option>
                                        <option value="C">Section C</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="erp-card p-6 border-amber-100 bg-amber-50">
                        <h3 className="text-sm font-black text-amber-800 uppercase tracking-widest mb-4">
                            <i className="fas fa-lightbulb mr-2"></i> Pro Tips
                        </h3>
                        <ul className="text-xs space-y-3 text-amber-700 font-medium leading-relaxed">
                            <li className="flex gap-2">
                                <i className="fas fa-check-circle mt-0.5"></i>
                                <span>Paste directly from Excel to preserve column alignment.</span>
                            </li>
                            <li className="flex gap-2">
                                <i className="fas fa-check-circle mt-0.5"></i>
                                <span>Register numbers are unique. Duplicates will be skipped automatically.</span>
                            </li>
                            <li className="flex gap-2">
                                <i className="fas fa-check-circle mt-0.5"></i>
                                <span>Ensure columns are in order: Reg No, Name, Mobile, Parent Mobile.</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentUploadSection;
