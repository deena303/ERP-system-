import React, { useState } from 'react';
import toast from 'react-hot-toast';

export default function FeedbackSection() {
    const [formData, setFormData] = useState({
        infrastructure: '',
        faculty: '',
        general: '',
        month: 'March 2025'
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('Feedback submitted:', formData);
        toast.success('Feedback submitted successfully. Thank you!');
        setFormData({ infrastructure: '', faculty: '', general: '', month: 'March 2025' });
    };

    return (
        <div className="max-w-2xl mx-auto">
            <div className="section-card">
                <div className="section-card-header">
                    <h3 className="flex items-center gap-2">
                        <i className="fas fa-comment-dots text-[#0E5C43]"></i>
                        Monthly Institutional Feedback
                    </h3>
                    <span className="badge-warning">{formData.month}</span>
                </div>
                <div className="section-card-body">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="erp-label">Infrastructure Feedback</label>
                            <textarea
                                className="erp-input min-h-[100px]"
                                placeholder="Share your thoughts on lab facilities, classrooms, library, etc."
                                value={formData.infrastructure}
                                onChange={e => setFormData({ ...formData, infrastructure: e.target.value })}
                                required
                            />
                        </div>

                        <div>
                            <label className="erp-label">Faculty & Academics Feedback</label>
                            <textarea
                                className="erp-input min-h-[100px]"
                                placeholder="Share your thoughts on teaching methods, syllabus coverage, etc."
                                value={formData.faculty}
                                onChange={e => setFormData({ ...formData, faculty: e.target.value })}
                                required
                            />
                        </div>

                        <div>
                            <label className="erp-label">General Suggestions</label>
                            <textarea
                                className="erp-input min-h-[100px]"
                                placeholder="Any other improvements or general suggestions for the college."
                                value={formData.general}
                                onChange={e => setFormData({ ...formData, general: e.target.value })}
                            />
                        </div>

                        <button type="submit" className="erp-btn-primary w-full justify-center">
                            Submit Feedback
                            <i className="fas fa-paper-plane ml-2"></i>
                        </button>
                    </form>
                </div>
            </div>

            <div className="mt-6 text-center text-slate-400 text-sm italic">
                <i className="fas fa-shield-alt mr-2 text-msajce-mint"></i>
                Your feedback is processed anonymously to ensure unbiased institutional growth.
            </div>
        </div>
    );
}
