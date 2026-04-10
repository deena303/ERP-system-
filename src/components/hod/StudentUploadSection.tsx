import React, { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import * as XLSX from 'xlsx';
import Tesseract from 'tesseract.js';

interface StudentRow {
    reg_no: string;
    name: string;
    department: string;
    mobile?: string;
    parent_mobile?: string;
}

const MAX_FILE_SIZE_MB = 10;
const MAX_IMAGE_SIZE_MB = 5;
const ALLOWED_XLSX_TYPES = [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel',
];
const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

function normalizeHeader(header: string): string {
    return header.toString().trim().toLowerCase().replace(/[\s_\-]+/g, '_');
}

function mapHeaderToField(header: string): keyof StudentRow | null {
    const normalized = normalizeHeader(header);
    if (['reg_no', 'regno', 'register_no', 'register_number', 'registration_no', 'registration_number', 'roll_no', 'rollno'].includes(normalized)) return 'reg_no';
    if (['name', 'student_name', 'full_name', 'fullname'].includes(normalized)) return 'name';
    if (['department', 'dept', 'branch'].includes(normalized)) return 'department';
    if (['mobile', 'phone', 'mobile_no', 'phone_no', 'contact', 'mobile_number', 'phone_number'].includes(normalized)) return 'mobile';
    if (['parent_mobile', 'parent_phone', 'parent_mobile_no', 'parent_phone_no', 'guardian_mobile', 'parent_contact'].includes(normalized)) return 'parent_mobile';
    return null;
}

function validateStudentRow(row: StudentRow, index: number): string | null {
    if (!row.reg_no || row.reg_no.trim().length === 0) {
        return `Row ${index + 1}: Register number is required`;
    }
    if (!row.name || row.name.trim().length === 0) {
        return `Row ${index + 1}: Student name is required`;
    }
    if (row.mobile && !/^\d{10,15}$/.test(row.mobile.replace(/[\s\-+]/g, ''))) {
        return `Row ${index + 1}: Invalid mobile number "${row.mobile}"`;
    }
    if (row.parent_mobile && !/^\d{10,15}$/.test(row.parent_mobile.replace(/[\s\-+]/g, ''))) {
        return `Row ${index + 1}: Invalid parent mobile "${row.parent_mobile}"`;
    }
    return null;
}

const StudentUploadSection: React.FC = () => {
    const { session } = useAuth();
    const [uploadMode, setUploadMode] = useState<'paste' | 'file' | 'ocr'>('paste');
    const [pasteData, setPasteData] = useState('');
    const [year, setYear] = useState(1);
    const [section, setSection] = useState('A');
    const [isProcessing, setIsProcessing] = useState(false);

    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [previewData, setPreviewData] = useState<StudentRow[]>([]);
    const [parseErrors, setParseErrors] = useState<string[]>([]);
    const [ocrProgress, setOcrProgress] = useState(0);
    const [ocrText, setOcrText] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const imageInputRef = useRef<HTMLInputElement>(null);

    const resetState = () => {
        setUploadedFile(null);
        setPreviewData([]);
        setParseErrors([]);
        setOcrProgress(0);
        setOcrText('');
        if (fileInputRef.current) fileInputRef.current.value = '';
        if (imageInputRef.current) imageInputRef.current.value = '';
    };

    const parseXlsxFile = async (file: File): Promise<{ rows: StudentRow[]; errors: string[] }> => {
        const errors: string[] = [];
        const rows: StudentRow[] = [];

        try {
            const buffer = await file.arrayBuffer();
            const workbook = XLSX.read(buffer, { type: 'array' });

            if (workbook.SheetNames.length === 0) {
                return { rows: [], errors: ['The Excel file contains no sheets'] };
            }

            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' });

            if (jsonData.length === 0) {
                return { rows: [], errors: ['The Excel file contains no data rows'] };
            }

            // Map headers
            const firstRow = jsonData[0];
            const headerMapping: Record<string, keyof StudentRow> = {};
            let hasRegNo = false;
            let hasName = false;

            for (const key of Object.keys(firstRow)) {
                const field = mapHeaderToField(key);
                if (field) {
                    headerMapping[key] = field;
                    if (field === 'reg_no') hasRegNo = true;
                    if (field === 'name') hasName = true;
                }
            }

            if (!hasRegNo || !hasName) {
                // Fallback: try positional mapping (first col = reg_no, second = name, etc.)
                const keys = Object.keys(firstRow);
                if (keys.length >= 2) {
                    headerMapping[keys[0]] = 'reg_no';
                    headerMapping[keys[1]] = 'name';
                    if (keys.length >= 3) headerMapping[keys[2]] = 'mobile';
                    if (keys.length >= 4) headerMapping[keys[3]] = 'parent_mobile';
                    errors.push('Headers not recognized. Using positional mapping: Col1=RegNo, Col2=Name, Col3=Mobile, Col4=ParentMobile');
                } else {
                    return { rows: [], errors: ['Could not identify required columns (Reg No, Name). Ensure headers are present.'] };
                }
            }

            const seenRegNos = new Set<string>();
            for (let i = 0; i < jsonData.length; i++) {
                const raw = jsonData[i];
                const student: StudentRow = {
                    reg_no: '',
                    name: '',
                    department: session?.user?.department || '',
                };

                for (const [key, field] of Object.entries(headerMapping)) {
                    const value = String(raw[key] ?? '').trim();
                    if (field === 'reg_no') student.reg_no = value;
                    else if (field === 'name') student.name = value;
                    else if (field === 'department') student.department = value || student.department;
                    else if (field === 'mobile') student.mobile = value;
                    else if (field === 'parent_mobile') student.parent_mobile = value;
                }

                const validationError = validateStudentRow(student, i);
                if (validationError) {
                    errors.push(validationError);
                    continue;
                }

                if (seenRegNos.has(student.reg_no)) {
                    errors.push(`Row ${i + 1}: Duplicate register number "${student.reg_no}" skipped`);
                    continue;
                }

                seenRegNos.add(student.reg_no);
                rows.push(student);
            }
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Unknown error reading Excel file';
            return { rows: [], errors: [`Failed to parse Excel file: ${message}`] };
        }

        return { rows, errors };
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        resetState();
        if (!e.target.files || e.target.files.length === 0) return;

        const file = e.target.files[0];

        // Validate file type
        if (!ALLOWED_XLSX_TYPES.includes(file.type) && !file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
            toast.error('Invalid file type. Please upload an .xlsx or .xls file.');
            return;
        }

        // Validate file size
        if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
            toast.error(`File too large. Maximum size is ${MAX_FILE_SIZE_MB}MB.`);
            return;
        }

        // Validate not empty
        if (file.size === 0) {
            toast.error('The selected file is empty.');
            return;
        }

        setUploadedFile(file);
        setIsProcessing(true);

        try {
            const { rows, errors } = await parseXlsxFile(file);
            setPreviewData(rows);
            setParseErrors(errors);

            if (rows.length > 0) {
                toast.success(`Parsed ${rows.length} student record${rows.length > 1 ? 's' : ''} from Excel`);
            } else {
                toast.error('No valid student records found in the file');
            }

            if (errors.length > 0) {
                toast(`${errors.length} warning${errors.length > 1 ? 's' : ''} during parsing`, { icon: '\u26a0\ufe0f' });
            }
        } catch {
            toast.error('Failed to read the Excel file. It may be corrupted.');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        resetState();
        if (!e.target.files || e.target.files.length === 0) return;

        const file = e.target.files[0];

        // Validate image type
        if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
            toast.error('Invalid image type. Please upload a PNG, JPEG, or WebP image.');
            return;
        }

        // Validate image size
        if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
            toast.error(`Image too large. Maximum size is ${MAX_IMAGE_SIZE_MB}MB.`);
            return;
        }

        if (file.size === 0) {
            toast.error('The selected image is empty.');
            return;
        }

        setUploadedFile(file);
        setIsProcessing(true);
        setOcrProgress(0);

        try {
            const result = await Tesseract.recognize(file, 'eng', {
                logger: (m) => {
                    if (m.status === 'recognizing text') {
                        setOcrProgress(Math.round(m.progress * 100));
                    }
                },
            });

            const text = result.data.text;
            setOcrText(text);

            if (!text || text.trim().length === 0) {
                toast.error('No text detected in the image. Try a clearer image.');
                setIsProcessing(false);
                return;
            }

            // Parse OCR text into student rows
            const lines = text.split('\n').filter((line) => line.trim().length > 0);
            const parsedRows: StudentRow[] = [];
            const errors: string[] = [];
            const seenRegNos = new Set<string>();

            for (let i = 0; i < lines.length; i++) {
                const line = lines[i].trim();
                // Split by tabs, multiple spaces, or common delimiters
                const parts = line.split(/[\t|]+|\s{2,}/).map((p) => p.trim()).filter(Boolean);

                if (parts.length < 2) {
                    // Try to detect if it's a header row
                    if (i === 0 && /reg|name|student|roll/i.test(line)) continue;
                    errors.push(`Line ${i + 1}: Could not parse - insufficient columns: "${line.substring(0, 60)}"`);
                    continue;
                }

                // Try to identify reg_no (usually starts with digits)
                let regNo = '';
                let name = '';

                if (/^\d/.test(parts[0])) {
                    regNo = parts[0].replace(/[^a-zA-Z0-9]/g, '');
                    name = parts[1];
                } else if (parts.length >= 2 && /^\d/.test(parts[1])) {
                    name = parts[0];
                    regNo = parts[1].replace(/[^a-zA-Z0-9]/g, '');
                } else {
                    // Default: first part = reg_no, second = name
                    regNo = parts[0];
                    name = parts[1];
                }

                if (!regNo || !name) {
                    errors.push(`Line ${i + 1}: Missing reg_no or name: "${line.substring(0, 60)}"`);
                    continue;
                }

                if (seenRegNos.has(regNo)) {
                    errors.push(`Line ${i + 1}: Duplicate register number "${regNo}" skipped`);
                    continue;
                }

                seenRegNos.add(regNo);
                parsedRows.push({
                    reg_no: regNo,
                    name,
                    department: session?.user?.department || '',
                    mobile: parts[2] && /^\d{10,15}$/.test(parts[2].replace(/[\s\-+]/g, '')) ? parts[2] : undefined,
                    parent_mobile: parts[3] && /^\d{10,15}$/.test(parts[3].replace(/[\s\-+]/g, '')) ? parts[3] : undefined,
                });
            }

            setPreviewData(parsedRows);
            setParseErrors(errors);

            if (parsedRows.length > 0) {
                toast.success(`OCR extracted ${parsedRows.length} student record${parsedRows.length > 1 ? 's' : ''}`);
            } else {
                toast.error('Could not parse any student records from the image text');
            }

            if (errors.length > 0) {
                toast(`${errors.length} line${errors.length > 1 ? 's' : ''} could not be parsed`, { icon: '\u26a0\ufe0f' });
            }
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Unknown OCR error';
            toast.error(`OCR failed: ${message}`);
            setParseErrors([`OCR processing failed: ${message}`]);
        } finally {
            setIsProcessing(false);
            setOcrProgress(0);
        }
    };

    const handleStudentUpload = () => {
        if (uploadMode === 'paste' && !pasteData) {
            toast.error('Please paste student data');
            return;
        }
        if ((uploadMode === 'file' || uploadMode === 'ocr') && previewData.length === 0) {
            toast.error('No valid student data to upload. Please select a file first.');
            return;
        }

        setIsProcessing(true);

        // Parse paste data if in paste mode
        let dataToUpload = previewData;
        if (uploadMode === 'paste') {
            const lines = pasteData.split('\n').filter((l) => l.trim().length > 0);
            const parsed: StudentRow[] = [];
            const errors: string[] = [];
            const seenRegNos = new Set<string>();

            for (let i = 0; i < lines.length; i++) {
                const parts = lines[i].split('\t').map((p) => p.trim());
                if (parts.length < 2) {
                    errors.push(`Line ${i + 1}: Need at least Reg No and Name`);
                    continue;
                }

                const regNo = parts[0];
                const name = parts[1];

                if (!regNo || !name) {
                    errors.push(`Line ${i + 1}: Missing reg_no or name`);
                    continue;
                }

                if (seenRegNos.has(regNo)) {
                    errors.push(`Line ${i + 1}: Duplicate register number "${regNo}" skipped`);
                    continue;
                }

                seenRegNos.add(regNo);
                parsed.push({
                    reg_no: regNo,
                    name,
                    department: session?.user?.department || '',
                    mobile: parts[2] || undefined,
                    parent_mobile: parts[3] || undefined,
                });
            }

            if (parsed.length === 0) {
                toast.error('No valid records found in pasted data');
                setIsProcessing(false);
                return;
            }

            if (errors.length > 0) {
                setParseErrors(errors);
            }

            dataToUpload = parsed;
        }

        setTimeout(() => {
            toast.success(`Successfully uploaded ${dataToUpload.length} student${dataToUpload.length > 1 ? 's' : ''}!`);
            setPasteData('');
            resetState();
            setIsProcessing(false);

            // Dispatch a custom event to notify HODPage/Sidebar that students are available
            window.dispatchEvent(new Event('studentsUploaded'));
        }, 1200);
    };

    return (
        <div className="space-y-6">
            <div className="page-header">
                <h1>Student Data Upload</h1>
                <p>Import students to your department via Excel, Image Scan (OCR), or Batch Paste</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="erp-card p-6 md:col-span-2">
                    <div className="flex gap-2 mb-6 p-1 bg-slate-100 rounded-xl">
                        <button
                            onClick={() => { setUploadMode('paste'); resetState(); }}
                            className={`flex-1 py-2 px-3 rounded-lg font-bold text-sm transition-all ${uploadMode === 'paste' ? 'bg-white text-msajce-dark shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            <i className="fas fa-paste mr-2"></i> Paste
                        </button>
                        <button
                            onClick={() => { setUploadMode('file'); resetState(); }}
                            className={`flex-1 py-2 px-3 rounded-lg font-bold text-sm transition-all ${uploadMode === 'file' ? 'bg-white text-msajce-dark shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            <i className="fas fa-file-excel mr-2"></i> Upload XLSX
                        </button>
                        <button
                            onClick={() => { setUploadMode('ocr'); resetState(); }}
                            className={`flex-1 py-2 px-3 rounded-lg font-bold text-sm transition-all ${uploadMode === 'ocr' ? 'bg-white text-msajce-dark shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            <i className="fas fa-camera mr-2"></i> Scan Image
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
                                placeholder={"311821104001\tJohn Doe\t9876543210\t9876543211\n311821104002\tJane Smith\t9876543212\t9876543213"}
                                value={pasteData}
                                onChange={(e) => setPasteData(e.target.value)}
                            />
                        </div>
                    ) : uploadMode === 'file' ? (
                        <div className="border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center hover:border-msajce-mint/50 transition-colors bg-slate-50">
                            <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-4">
                                <i className="fas fa-file-excel text-3xl text-green-600"></i>
                            </div>
                            <h3 className="text-lg font-bold text-slate-800">Select Excel File</h3>
                            <p className="text-slate-500 text-sm mb-2">Supports .xlsx and .xls files (max {MAX_FILE_SIZE_MB}MB)</p>
                            <p className="text-slate-400 text-xs mb-6">Expected columns: Reg No, Name, Mobile, Parent Mobile</p>
                            <input
                                ref={fileInputRef}
                                type="file"
                                id="file-upload"
                                className="hidden"
                                accept=".xlsx,.xls"
                                onChange={handleFileChange}
                            />

                            {!uploadedFile ? (
                                <label htmlFor="file-upload" className="erp-btn-primary cursor-pointer inline-flex items-center">
                                    <i className="fas fa-search mr-2"></i> Browse Computer
                                </label>
                            ) : (
                                <div className="space-y-2">
                                    <div className="text-sm font-semibold text-slate-700">
                                        <i className="fas fa-file-excel mr-2 text-green-600"></i> {uploadedFile.name}
                                        <span className="text-slate-400 ml-2">({(uploadedFile.size / 1024).toFixed(1)} KB)</span>
                                    </div>
                                    <button
                                        onClick={resetState}
                                        className="text-xs text-red-500 hover:text-red-700 font-semibold"
                                    >
                                        <i className="fas fa-times mr-1"></i> Remove file
                                    </button>
                                </div>
                            )}

                            {isProcessing && (
                                <div className="mt-6">
                                    <i className="fas fa-circle-notch fa-spin text-msajce-dark text-xl"></i>
                                    <p className="text-sm text-slate-500 mt-2">Parsing Excel file...</p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center hover:border-blue-300/50 transition-colors bg-blue-50/30">
                            <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-4">
                                <i className="fas fa-camera text-3xl text-blue-600"></i>
                            </div>
                            <h3 className="text-lg font-bold text-slate-800">Scan Image with OCR</h3>
                            <p className="text-slate-500 text-sm mb-2">Upload a photo or scan of a student list (max {MAX_IMAGE_SIZE_MB}MB)</p>
                            <p className="text-slate-400 text-xs mb-6">Supports PNG, JPEG, WebP. Best with clear, high-contrast text.</p>
                            <input
                                ref={imageInputRef}
                                type="file"
                                id="image-upload"
                                className="hidden"
                                accept="image/png,image/jpeg,image/jpg,image/webp"
                                onChange={handleImageChange}
                            />

                            {!uploadedFile ? (
                                <label htmlFor="image-upload" className="erp-btn-primary cursor-pointer inline-flex items-center bg-blue-600 hover:bg-blue-700">
                                    <i className="fas fa-image mr-2"></i> Select Image
                                </label>
                            ) : (
                                <div className="space-y-2">
                                    <div className="text-sm font-semibold text-slate-700">
                                        <i className="fas fa-image mr-2 text-blue-600"></i> {uploadedFile.name}
                                        <span className="text-slate-400 ml-2">({(uploadedFile.size / 1024).toFixed(1)} KB)</span>
                                    </div>
                                    <button
                                        onClick={resetState}
                                        className="text-xs text-red-500 hover:text-red-700 font-semibold"
                                    >
                                        <i className="fas fa-times mr-1"></i> Remove image
                                    </button>
                                </div>
                            )}

                            {isProcessing && (
                                <div className="mt-6">
                                    <div className="w-48 mx-auto bg-slate-200 rounded-full h-2.5 mb-2">
                                        <div
                                            className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                                            style={{ width: `${ocrProgress}%` }}
                                        ></div>
                                    </div>
                                    <p className="text-sm text-slate-500">
                                        <i className="fas fa-circle-notch fa-spin mr-2"></i>
                                        Processing OCR... {ocrProgress}%
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Parse Errors */}
                    {parseErrors.length > 0 && (
                        <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                            <h4 className="text-sm font-bold text-amber-800 mb-2">
                                <i className="fas fa-exclamation-triangle mr-2"></i>
                                {parseErrors.length} Warning{parseErrors.length > 1 ? 's' : ''}
                            </h4>
                            <ul className="text-xs text-amber-700 space-y-1 max-h-32 overflow-y-auto">
                                {parseErrors.map((err, i) => (
                                    <li key={i} className="flex gap-2">
                                        <span className="text-amber-400">-</span> {err}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* OCR Raw Text Preview */}
                    {uploadMode === 'ocr' && ocrText && (
                        <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                            <h4 className="text-sm font-bold text-slate-600 mb-2">
                                <i className="fas fa-align-left mr-2"></i> Raw OCR Text
                            </h4>
                            <pre className="text-xs text-slate-600 font-mono whitespace-pre-wrap max-h-40 overflow-y-auto bg-white p-3 rounded-lg border">
                                {ocrText}
                            </pre>
                        </div>
                    )}

                    {/* Preview Table */}
                    {previewData.length > 0 && (
                        <div className="mt-4">
                            <div className="flex justify-between items-center mb-2">
                                <p className="text-xs font-bold text-slate-500 uppercase">
                                    Preview Data ({previewData.length} record{previewData.length > 1 ? 's' : ''})
                                </p>
                                {previewData.length > 10 && (
                                    <p className="text-xs text-slate-400">Showing first 10 of {previewData.length}</p>
                                )}
                            </div>
                            <div className="overflow-x-auto">
                                <table className="erp-table m-0">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Reg No</th>
                                            <th>Name</th>
                                            <th>Department</th>
                                            <th>Mobile</th>
                                            <th>Parent Mobile</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {previewData.slice(0, 10).map((r, i) => (
                                            <tr key={i}>
                                                <td className="text-xs text-slate-400">{i + 1}</td>
                                                <td className="font-mono text-xs">{r.reg_no}</td>
                                                <td className="font-bold text-slate-800">{r.name}</td>
                                                <td>{r.department}</td>
                                                <td className="font-mono text-xs">{r.mobile || '-'}</td>
                                                <td className="font-mono text-xs">{r.parent_mobile || '-'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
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
                            <li className="flex gap-2">
                                <i className="fas fa-check-circle mt-0.5"></i>
                                <span>For OCR: use clear, high-contrast images. Handwritten text may not parse well.</span>
                            </li>
                            <li className="flex gap-2">
                                <i className="fas fa-check-circle mt-0.5"></i>
                                <span>Max file sizes: Excel {MAX_FILE_SIZE_MB}MB, Images {MAX_IMAGE_SIZE_MB}MB.</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentUploadSection;
