import { useState } from 'react'
import { mockDb } from '../../data/mockData'
import { useAuth } from '../../context/AuthContext'
import { PlanningUnit, Topic } from '../../types/database'

export default function PlanningSection() {
    const { session } = useAuth()
    const facultyId = session?.user?.id ?? 'f-1'
    const plans = mockDb.planning.getByFaculty(facultyId)

    // Choose first plan for UI demo purposes
    const plan = plans[0]

    const [objectives, setObjectives] = useState(plan?.course_objectives || ['', '', '', '', ''])
    const [outcomes, setOutcomes] = useState(plan?.course_outcomes || ['', '', '', '', ''])
    const [units, setUnits] = useState<PlanningUnit[]>(plan?.units || [])

    const handleSave = () => {
        if (plan) {
            mockDb.planning.update(plan.id, objectives, outcomes, units, facultyId)
            alert('Course Plan Saved Successfully & Logged!')
        }
    }

    const addTopic = (unitId: string) => {
        setUnits(prev => prev.map(u => {
            if (u.id === unitId) {
                const newTopic: Topic = {
                    id: `t-${Date.now()}`,
                    name: '',
                    hours: 1
                }
                return { ...u, topics: [...u.topics, newTopic] }
            }
            return u
        }))
    }

    const updateTopic = (unitId: string, topicId: string, field: keyof Topic, value: string | number) => {
        setUnits(prev => prev.map(u => {
            if (u.id === unitId) {
                return {
                    ...u,
                    topics: u.topics.map(t => t.id === topicId ? { ...t, [field]: value } : t)
                }
            }
            return u
        }))
    }

    const deleteTopic = (unitId: string, topicId: string) => {
        setUnits(prev => prev.map(u => {
            if (u.id === unitId) {
                return {
                    ...u,
                    topics: u.topics.filter(t => t.id !== topicId)
                }
            }
            return u
        }))
    }

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="page-header">
                <h1>Course Planning</h1>
                <p>Define objectives, outcomes, and syllabus units</p>
            </div>

            {!plan ? (
                <div className="erp-card p-6 text-center text-slate-500">
                    <p>No subjects assigned to you currently for planning.</p>
                </div>
            ) : (
                <div className="space-y-6">
                    <div className="erp-card p-6">
                        <h2 className="text-xl font-bold text-msajce-dark mb-4">{plan.subject_code} - {plan.subject_name}</h2>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div>
                                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-3">Course Objectives</h3>
                                <div className="space-y-3 mb-6">
                                    {objectives.map((obj, i) => (
                                        <input
                                            key={i}
                                            className="erp-input w-full"
                                            placeholder={`Objective ${i + 1}`}
                                            value={obj}
                                            onChange={e => {
                                                const newObjs = [...objectives]
                                                newObjs[i] = e.target.value
                                                setObjectives(newObjs)
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div>
                                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-3">Course Outcomes (CO)</h3>
                                <div className="space-y-3 mb-6">
                                    {outcomes.map((co, i) => (
                                        <div key={i} className="flex gap-3">
                                            <span className="font-bold text-msajce-dark w-10 py-2">CO{i + 1}</span>
                                            <input
                                                className="erp-input flex-1"
                                                placeholder={`Outcome ${i + 1}`}
                                                value={co}
                                                onChange={e => {
                                                    const newCOs = [...outcomes]
                                                    newCOs[i] = e.target.value
                                                    setOutcomes(newCOs)
                                                }}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="erp-card p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-slate-800">Unit Wise Syllabus Planning</h3>
                            <button onClick={handleSave} className="erp-btn-primary">
                                <i className="fas fa-save mr-2"></i> Save Changes
                            </button>
                        </div>

                        <div className="space-y-6">
                            {units.map((u) => {
                                const totalHours = u.topics.reduce((sum, t) => sum + (Number(t.hours) || 0), 0)
                                return (
                                    <div key={u.id} className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm bg-white">
                                        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
                                            <div>
                                                <h4 className="font-bold text-msajce-dark text-lg">Unit {u.unit_number}: {u.title}</h4>
                                                <p className="text-xs text-slate-500 font-semibold mt-0.5">Estimated: {u.estimated_hours} Hours | Planned: <span className={totalHours > u.estimated_hours ? 'text-red-600' : 'text-msajce-dark'}>{totalHours} Hours</span></p>
                                            </div>
                                            <button
                                                onClick={() => addTopic(u.id)}
                                                className="erp-btn-ghost text-xs py-1.5 px-3 bg-msajce-mint/20 hover:bg-msajce-mint"
                                            >
                                                <i className="fas fa-plus mr-1"></i> Add Topic
                                            </button>
                                        </div>

                                        <div className="p-4 bg-white">
                                            {u.topics.length === 0 ? (
                                                <div className="text-center py-8 text-slate-400 border-2 border-dashed border-slate-100 rounded-xl">
                                                    <p className="text-sm">No topics added yet for this unit.</p>
                                                </div>
                                            ) : (
                                                <div className="grid grid-cols-1 gap-3">
                                                    {u.topics.map((t) => (
                                                        <div key={t.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 group transition-all hover:shadow-sm">
                                                            <div className="flex-1">
                                                                <input
                                                                    className="bg-transparent border-none font-semibold text-slate-700 w-full focus:ring-0 placeholder:text-slate-300"
                                                                    placeholder="Enter topic name..."
                                                                    value={t.name}
                                                                    onChange={e => updateTopic(u.id, t.id, 'name', e.target.value)}
                                                                />
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <div className="flex items-center bg-white border border-slate-200 rounded-lg px-2">
                                                                    <input
                                                                        type="number"
                                                                        className="w-10 bg-transparent border-none text-center font-bold text-msajce-dark py-1 px-0 focus:ring-0"
                                                                        value={t.hours}
                                                                        min="1"
                                                                        onChange={e => updateTopic(u.id, t.id, 'hours', parseInt(e.target.value) || 0)}
                                                                    />
                                                                    <span className="text-[10px] font-black uppercase text-slate-400 pr-1">Hrs</span>
                                                                </div>
                                                                <button
                                                                    onClick={() => deleteTopic(u.id, t.id)}
                                                                    className="text-slate-300 hover:text-red-500 p-2 transition-colors"
                                                                    title="Delete Topic"
                                                                >
                                                                    <i className="fas fa-trash-alt"></i>
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
