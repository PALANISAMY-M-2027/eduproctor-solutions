
import React, { useState, useEffect } from 'react';
import { Student, UserRole, AcademicRecord, LeaveDetail, SkillrackDetails, NPTELCourse } from '../types';
import { analyzeStudentGap } from '../services/geminiService';
import { generateStudentPDF, PDFExportOptions } from '../utils/pdfHelper';

interface SectionProps {
  title: string;
  icon: string;
  children: React.ReactNode;
}

const Section: React.FC<SectionProps> = ({ title, icon, children }) => (
  <div className="space-y-4">
    <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
       <i className={`fa-solid ${icon} text-indigo-500`}></i>
       <h4 className="font-bold text-slate-800 text-sm uppercase tracking-wide">{title}</h4>
    </div>
    {children}
  </div>
);

const DataRow = ({ label, value }: { label: string; value: string | number }) => (
  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex justify-between items-center">
    <span className="text-xs font-bold text-slate-400 uppercase">{label}</span>
    <span className="text-sm font-bold text-slate-700">{value}</span>
  </div>
);

interface StudentDetailsProps {
  student: Student;
  userRole: UserRole;
  onClose: () => void;
  onUpdate: (updated: Student) => void;
  onDelete?: (id: string) => void;
  canDelete?: boolean;
}

const StudentDetails: React.FC<StudentDetailsProps> = ({ student, userRole, onClose, onUpdate, onDelete, canDelete }) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'academics' | 'skills' | 'engagement' | 'leaves' | 'history' | 'ai' | 'export'>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Student>(student);
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  // PDF Export State
  const [pdfOptions, setPdfOptions] = useState<PDFExportOptions>({
    includeParents: true,
    includeAcademics: true,
    includeSkills: true,
    includePTM: true,
    includeAttendance: true,
    includeLeaves: true,
    includeActivities: true
  });

  const canEdit = userRole === UserRole.STUDENT || userRole === UserRole.ADMIN;
  const isStudent = userRole === UserRole.STUDENT;
  const canSeeHistory = userRole === UserRole.ADMIN || userRole === UserRole.TEACHER;
  const canExport = userRole === UserRole.ADMIN || userRole === UserRole.TEACHER;

  useEffect(() => {
    setFormData(student);
  }, [student]);

  const handleSave = () => {
    onUpdate(formData);
    setIsEditing(false);
  };

  useEffect(() => {
    if (activeTab === 'ai' && !aiAnalysis) {
      setLoadingAi(true);
      analyzeStudentGap(student).then(res => { setAiAnalysis(res); setLoadingAi(false); });
    }
  }, [activeTab, student]);

  const updateAcademic = (index: number, field: keyof AcademicRecord, value: any) => {
    const newRecords = [...formData.academicRecords];
    newRecords[index] = { ...newRecords[index], [field]: value };
    setFormData({ ...formData, academicRecords: newRecords });
  };

  const handleAddSemester = () => {
    const nextSem = (formData.academicRecords[formData.academicRecords.length - 1]?.semester || 0) + 1;
    const newRecord: AcademicRecord = {
      semester: nextSem,
      gpa: 0,
      credits: 0,
      backlogs: 0,
      internalMarks: {},
      externalMarks: {}
    };
    setFormData({ ...formData, academicRecords: [...formData.academicRecords, newRecord] });
  };

  const updateSkill = (field: keyof SkillrackDetails, value: any) => {
    setFormData({ ...formData, skillrack: { ...formData.skillrack, [field]: value } });
  };

  const updateLevelBreakdown = (index: number, value: number) => {
    const newBreakdown = [...formData.skillrack.levelBreakdown];
    newBreakdown[index] = value;
    updateSkill('levelBreakdown', newBreakdown);
  };

  const handleAddLanguage = () => {
    const name = prompt("Enter Language Name (e.g. C++):");
    if (!name) return;
    const count = parseInt(prompt("Enter Total Programs Solved:") || "0");
    setFormData({
      ...formData,
      skillrack: {
        ...formData.skillrack,
        languages: { ...formData.skillrack.languages, [name]: count }
      }
    });
  };

  const handleAddInvolvement = (field: 'competitions' | 'workshops' | 'coCurricular' | 'extraCurricular') => {
    const entry = prompt(`Add entry for ${field}:`);
    if (!entry) return;
    setFormData({ ...formData, [field]: [...(formData[field] || []), entry] });
  };

  const handleRemoveInvolvement = (field: 'competitions' | 'workshops' | 'coCurricular' | 'extraCurricular', index: number) => {
    const newList = [...(formData[field] || [])];
    newList.splice(index, 1);
    setFormData({ ...formData, [field]: newList });
  };

  const handleAddLeave = () => {
    const startDate = prompt("Enter Start Date (YYYY-MM-DD):", new Date().toISOString().split('T')[0]);
    if (!startDate) return;
    const endDate = prompt("Enter End Date (YYYY-MM-DD):", startDate);
    if (!endDate) return;
    const reason = prompt("Enter Reason for Leave:");
    if (!reason) return;

    const newLeave: LeaveDetail = {
      id: 'L' + Date.now().toString().slice(-4),
      startDate,
      endDate,
      reason,
      status: 'Pending'
    };

    const updated = { ...formData, leaves: [...(formData.leaves || []), newLeave] };
    setFormData(updated);
    onUpdate(updated);
  };

  const togglePdfOption = (key: keyof PDFExportOptions) => {
    setPdfOptions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const currentDisplay = formData;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex justify-end">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col animate-slideIn overflow-hidden">
        <header className="p-6 border-b flex items-center justify-between sticky top-0 bg-white z-20">
          <div className="flex items-center gap-4">
            <button onClick={onClose} className="w-10 h-10 flex items-center justify-center hover:bg-slate-100 rounded-full transition-colors">
               <i className="fa-solid fa-arrow-left text-slate-500"></i>
            </button>
            <h2 className="text-xl font-bold text-slate-800 tracking-tight">Digital Profile</h2>
          </div>
          {canEdit && (
            <button 
              onClick={() => isEditing ? handleSave() : setIsEditing(true)}
              className={`px-6 py-2 rounded-xl text-sm font-bold shadow-lg transition-all ${isEditing ? 'bg-emerald-600 text-white' : 'bg-indigo-600 text-white'}`}
            >
              {isEditing ? 'Confirm Update' : 'Edit Profile'}
            </button>
          )}
          {(!canEdit && canDelete) && (
            <button
              onClick={() => {
                if (!window.confirm('Delete this student record? This action is irreversible.')) return;
                if (typeof onDelete === 'function') onDelete(student.id);
              }}
              className="ml-4 px-4 py-2 rounded-xl text-sm font-bold shadow-lg transition-all bg-rose-500 text-white"
            >
              Delete Student
            </button>
          )}
        </header>

        <div className="flex-1 overflow-y-auto">
          <div className="p-10 bg-slate-50 flex items-center gap-8 border-b">
            <img src={currentDisplay.photoUrl} className="w-32 h-32 rounded-3xl object-cover shadow-xl border-4 border-white" />
            <div className="space-y-1">
              {isEditing ? (
                <input 
                  type="text" 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="text-3xl font-black text-slate-900 bg-white border-b-2 border-indigo-500 px-2 rounded-t-lg w-full outline-none"
                />
              ) : (
                <h3 className="text-3xl font-black text-slate-900">{currentDisplay.name}</h3>
              )}
              <div className="flex items-center gap-3 text-slate-500 font-semibold text-sm">
                <span>{currentDisplay.id}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                <span>{currentDisplay.email}</span>
                {isEditing ? (
                  <input type="text" value={formData.phone || ''} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="Phone" className="ml-3 p-1 border rounded text-sm" />
                ) : (
                  currentDisplay.phone && <span className="ml-3">{currentDisplay.phone}</span>
                )}
              </div>
            </div>
          </div>

          <div className="px-8 border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10 overflow-x-auto">
            <div className="flex gap-8">
              {['profile', 'academics', 'skills', 'engagement', 'leaves', 'history', 'ai', 'export'].map(tab => {
                if (tab === 'history' && !canSeeHistory) return null;
                if (tab === 'export' && !canExport) return null;
                return (
                  <button 
                    key={tab} 
                    onClick={() => setActiveTab(tab as any)} 
                    className={`py-5 text-sm font-bold capitalize border-b-2 transition-all whitespace-nowrap ${activeTab === tab ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400'}`}
                  >
                    {tab === 'ai' ? 'AI Mentor' : tab}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-10 space-y-10 pb-32">
            {activeTab === 'profile' && (
              <div className="space-y-8 animate-fadeIn">
                <Section title="Parental Contacts" icon="fa-user-group">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                         <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Father</p>
                         {isEditing ? (
                           <>
                             <input className="w-full text-sm font-semibold p-3 border rounded-xl" value={formData.parents.fatherName} onChange={e => setFormData({...formData, parents: {...formData.parents, fatherName: e.target.value}})} />
                             <input className="w-full text-sm p-2 mt-2 border rounded-xl" value={formData.parents.fatherContact || ''} onChange={e => setFormData({...formData, parents: {...formData.parents, fatherContact: e.target.value}})} placeholder="Father Phone" />
                           </>
                         ) : (
                           <>
                             <p className="text-sm font-bold">{currentDisplay.parents.fatherName || 'Not Set'}</p>
                             <p className="text-sm text-slate-500 mt-1">{currentDisplay.parents.fatherContact || 'No contact'}</p>
                           </>
                         )}
                      </div>
                      <div>
                         <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Mother</p>
                         {isEditing ? (
                           <>
                             <input className="w-full text-sm font-semibold p-3 border rounded-xl" value={formData.parents.motherName} onChange={e => setFormData({...formData, parents: {...formData.parents, motherName: e.target.value}})} />
                             <input className="w-full text-sm p-2 mt-2 border rounded-xl" value={formData.parents.motherContact || ''} onChange={e => setFormData({...formData, parents: {...formData.parents, motherContact: e.target.value}})} placeholder="Mother Phone" />
                           </>
                         ) : (
                           <>
                             <p className="text-sm font-bold">{currentDisplay.parents.motherName || 'Not Set'}</p>
                             <p className="text-sm text-slate-500 mt-1">{currentDisplay.parents.motherContact || 'No contact'}</p>
                           </>
                         )}
                      </div>
                    </div>
                </Section>
                <Section title="Experience" icon="fa-briefcase">
                   {isEditing ? (
                     <textarea className="w-full p-4 border rounded-2xl text-sm min-h-[100px]" value={formData.internships.join('\n')} onChange={e => setFormData({...formData, internships: e.target.value.split('\n')})} />
                   ) : (
                     <div className="flex flex-wrap gap-2">
                        {currentDisplay.internships.map((int, i) => (
                          <span key={i} className="px-4 py-2 bg-slate-100 rounded-xl text-sm font-medium">{int}</span>
                        ))}
                     </div>
                   )}
                </Section>
                <Section title="NPTEL / Online Courses" icon="fa-certificate">
                  {currentDisplay.nptel && currentDisplay.nptel.length > 0 ? (
                    <div className="space-y-3">
                      {currentDisplay.nptel.map((c: NPTELCourse) => (
                        <div key={c.id} className="p-3 bg-white border rounded-2xl flex items-center justify-between">
                          <div>
                            <p className="font-bold text-slate-800">{c.title}</p>
                            <p className="text-[10px] text-slate-400 uppercase">{c.status}</p>
                          </div>
                          {c.certificateUrl ? (
                            <a href={c.certificateUrl} target="_blank" rel="noreferrer" className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-black">View Cert</a>
                          ) : (
                            <span className="px-3 py-1 text-xs font-bold bg-slate-100 rounded">No Cert</span>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">No NPTEL / online course records.</p>
                  )}
                </Section>
              </div>
            )}

            {activeTab === 'academics' && (
              <div className="space-y-6 animate-fadeIn">
                 <div className="flex justify-between items-center">
                    <h4 className="text-sm font-bold text-slate-800 uppercase tracking-widest">Semester Performance</h4>
                    {isStudent && (
                      <button onClick={handleAddSemester} className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100 hover:scale-105 active:scale-95 transition-all">
                        + Add Semester
                      </button>
                    )}
                 </div>
                 {formData.academicRecords.map((rec, i) => (
                    <div key={i} className="bg-white border rounded-3xl p-6 shadow-sm">
                       <div className="flex justify-between items-center mb-4">
                          <h4 className="font-bold">Semester {rec.semester}</h4>
                          {isEditing ? (
                            <input type="number" step="0.1" className="w-20 p-2 border rounded-lg text-sm font-bold" value={rec.gpa} onChange={e => updateAcademic(i, 'gpa', parseFloat(e.target.value))} />
                          ) : (
                            <span className="text-2xl font-black text-indigo-600">{rec.gpa}</span>
                          )}
                       </div>
                       <div className="grid grid-cols-2 gap-4">
                          {isEditing ? (
                            <>
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-400">Credits</label>
                                <input type="number" className="w-full p-2 border rounded-lg text-xs" placeholder="Credits" value={rec.credits} onChange={e => updateAcademic(i, 'credits', parseInt(e.target.value))} />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-400">Backlogs</label>
                                <input type="number" className="w-full p-2 border rounded-lg text-xs" placeholder="Backlogs" value={rec.backlogs} onChange={e => updateAcademic(i, 'backlogs', parseInt(e.target.value))} />
                              </div>
                            </>
                          ) : (
                            <>
                              <DataRow label="Credits" value={rec.credits} />
                              <DataRow label="Backlogs" value={rec.backlogs} />
                            </>
                          )}
                       </div>
                    </div>
                 ))}
              </div>
            )}

            {activeTab === 'skills' && (
               <div className="space-y-8 animate-fadeIn">
                  <div className="bg-slate-900 rounded-3xl p-8 text-white grid grid-cols-2 md:grid-cols-4 gap-6">
                     <div className="space-y-1">
                        <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Level</p>
                        {isEditing ? <input type="number" className="text-2xl font-black bg-white/10 w-full rounded p-1" value={formData.skillrack.level} onChange={e => updateSkill('level', parseInt(e.target.value))} /> : <h4 className="text-2xl font-black">{currentDisplay.skillrack.level}</h4>}
                     </div>
                     <div className="space-y-1">
                        <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Medals</p>
                        {isEditing ? <input type="number" className="text-2xl font-black bg-white/10 w-full rounded p-1 text-amber-400" value={formData.skillrack.medals} onChange={e => updateSkill('medals', parseInt(e.target.value))} /> : <h4 className="text-2xl font-black text-amber-400">{currentDisplay.skillrack.medals}</h4>}
                     </div>
                     <div className="space-y-1">
                        <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Total Solved</p>
                        {isEditing ? <input type="number" className="text-2xl font-black bg-white/10 w-full rounded p-1" value={formData.skillrack.totalSolved} onChange={e => updateSkill('totalSolved', parseInt(e.target.value))} /> : <h4 className="text-2xl font-black">{currentDisplay.skillrack.totalSolved}</h4>}
                     </div>
                     <div className="space-y-1">
                        <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">DC / DT</p>
                        <div className="flex items-center gap-2">
                          {isEditing ? (
                            <>
                              <input type="number" className="text-sm font-black bg-white/10 w-12 rounded p-1" value={formData.skillrack.dcCount} onChange={e => updateSkill('dcCount', parseInt(e.target.value))} />
                              <span>/</span>
                              <input type="number" className="text-sm font-black bg-white/10 w-12 rounded p-1" value={formData.skillrack.dtCount} onChange={e => updateSkill('dtCount', parseInt(e.target.value))} />
                            </>
                          ) : (
                            <h4 className="text-2xl font-black">{currentDisplay.skillrack.dcCount} <span className="text-xs text-slate-500 font-bold">/</span> {currentDisplay.skillrack.dtCount}</h4>
                          )}
                        </div>
                     </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <DataRow label="Tracks Solved" value={currentDisplay.skillrack.tracksSolved} />
                     <DataRow label="Tutorials Solved" value={currentDisplay.skillrack.tutorialsSolved} />
                  </div>

                  <Section title="6 Level Breakdown" icon="fa-layer-group">
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                      {["L1-10", "L11-20", "L21-30", "L31-40", "L41-50", "L51+"].map((label, idx) => (
                        <div key={label} className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex flex-col items-center">
                          <span className="text-[8px] font-black text-slate-400 uppercase mb-1">{label}</span>
                          {isEditing ? (
                            <input 
                              type="number" 
                              className="w-full text-center text-sm font-black bg-white border rounded-lg p-1" 
                              value={formData.skillrack.levelBreakdown[idx]} 
                              onChange={e => updateLevelBreakdown(idx, parseInt(e.target.value))} 
                            />
                          ) : (
                            <span className="text-sm font-black text-indigo-600">{currentDisplay.skillrack.levelBreakdown[idx]}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </Section>

                  <Section title="Tech Proficiency (Language Wise)" icon="fa-laptop-code">
                    <div className="space-y-6">
                       {Object.entries(currentDisplay.skillrack.languages).map(([lang, count]) => {
                         const total = currentDisplay.skillrack.totalSolved || 1;
                         // Fix: Explicitly cast count and total as numbers for the arithmetic operation
                         const pct = Math.round(((count as number) / (total as number)) * 100);
                         return (
                           <div key={lang}>
                             <div className="flex justify-between items-center mb-1">
                               <div className="flex items-center gap-2">
                                  <span className="text-xs font-black uppercase text-slate-700">{lang}</span>
                                  <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 rounded-full">{count} Solved</span>
                               </div>
                               <span className="text-xs font-black text-indigo-600">{pct}%</span>
                             </div>
                             <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-indigo-500 transition-all duration-500" style={{width: `${pct}%`}}></div>
                             </div>
                           </div>
                         );
                       })}
                       {isEditing && (
                         <button onClick={handleAddLanguage} className="w-full py-3 border-2 border-dashed border-indigo-200 rounded-2xl text-[10px] font-black uppercase text-indigo-400 hover:bg-indigo-50 transition-all mt-2">
                           + Register New Language Stats
                         </button>
                       )}
                    </div>
                  </Section>
               </div>
            )}

            {activeTab === 'engagement' && (
              <div className="space-y-10 animate-fadeIn">
                <EngagementSection 
                  title="Competitions" 
                  icon="fa-trophy" 
                  items={currentDisplay.competitions} 
                  isEditing={isEditing} 
                  onAdd={() => handleAddInvolvement('competitions')} 
                  onRemove={(idx) => handleRemoveInvolvement('competitions', idx)} 
                />
                <EngagementSection 
                  title="Workshops" 
                  icon="fa-chalkboard-user" 
                  items={currentDisplay.workshops} 
                  isEditing={isEditing} 
                  onAdd={() => handleAddInvolvement('workshops')} 
                  onRemove={(idx) => handleRemoveInvolvement('workshops', idx)} 
                />
                <EngagementSection 
                  title="Co-curricular Activities" 
                  icon="fa-people-group" 
                  items={currentDisplay.coCurricular} 
                  isEditing={isEditing} 
                  onAdd={() => handleAddInvolvement('coCurricular')} 
                  onRemove={(idx) => handleRemoveInvolvement('coCurricular', idx)} 
                />
                <EngagementSection 
                  title="Extra-curricular Activities" 
                  icon="fa-masks-theater" 
                  items={currentDisplay.extraCurricular} 
                  isEditing={isEditing} 
                  onAdd={() => handleAddInvolvement('extraCurricular')} 
                  onRemove={(idx) => handleRemoveInvolvement('extraCurricular', idx)} 
                />
              </div>
            )}

            {activeTab === 'leaves' && (
              <div className="space-y-6 animate-fadeIn">
                <div className="flex justify-between items-center">
                   <h4 className="text-sm font-bold text-slate-800 uppercase tracking-widest">Leave Applications</h4>
                   {isStudent && (
                     <button 
                       onClick={handleAddLeave}
                       className="px-6 py-3 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-indigo-100 hover:scale-[1.05] active:scale-95 transition-all"
                     >
                       <i className="fa-solid fa-paper-plane mr-2"></i> Apply For Leave
                     </button>
                   )}
                </div>
                <div className="space-y-4">
                  {currentDisplay.leaves && currentDisplay.leaves.length > 0 ? [...currentDisplay.leaves].reverse().map(leave => (
                    <div key={leave.id} className="p-6 bg-white border border-slate-100 rounded-[1.5rem] shadow-sm flex flex-col md:flex-row justify-between gap-4 group">
                       <div className="space-y-1">
                          <p className="text-xs font-bold text-slate-400 uppercase">{leave.startDate} to {leave.endDate}</p>
                          <p className="font-bold text-slate-800">{leave.reason}</p>
                       </div>
                       <div className="flex items-center gap-3">
                          <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                            leave.status === 'Approved' ? 'bg-emerald-50 text-emerald-600' :
                            leave.status === 'Pending' ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'
                          }`}>
                            {leave.status}
                          </span>
                          {!isStudent && leave.status === 'Pending' && (
                            <div className="flex gap-2">
                               <button 
                                 title="Approve Leave"
                                 onClick={() => {
                                   const updated = { ...formData, leaves: formData.leaves.map(l => l.id === leave.id ? { ...l, status: 'Approved' } : l) };
                                   setFormData(updated);
                                   onUpdate(updated);
                                 }}
                                 className="w-10 h-10 bg-emerald-500 text-white rounded-xl flex items-center justify-center hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-100"
                               >
                                 <i className="fa-solid fa-check"></i>
                               </button>
                               <button 
                                 title="Reject Leave"
                                 onClick={() => {
                                   const updated = { ...formData, leaves: formData.leaves.map(l => l.id === leave.id ? { ...l, status: 'Rejected' } : l) };
                                   setFormData(updated);
                                   onUpdate(updated);
                                 }}
                                 className="w-10 h-10 bg-rose-500 text-white rounded-xl flex items-center justify-center hover:bg-rose-600 transition-colors shadow-lg shadow-rose-100"
                               >
                                 <i className="fa-solid fa-xmark"></i>
                               </button>
                            </div>
                          )}
                       </div>
                    </div>
                  )) : <div className="text-center py-20 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-100 text-slate-400 font-bold uppercase tracking-widest text-[10px]">No leave records found</div>}
                </div>
              </div>
            )}

            {activeTab === 'history' && (
              <div className="space-y-4 animate-fadeIn">
                 <h4 className="text-sm font-bold text-slate-800 uppercase tracking-widest">Version History Log</h4>
                 <div className="space-y-3">
                    {currentDisplay.history && currentDisplay.history.length > 0 ? [...currentDisplay.history].reverse().map((entry) => (
                      <div key={entry.id} className="p-4 bg-white border rounded-2xl shadow-sm text-xs">
                        <div className="flex justify-between items-center mb-2">
                           <span className="font-black text-indigo-600">{entry.timestamp}</span>
                           <span className="bg-slate-100 px-2 py-0.5 rounded font-bold">{entry.changedBy}</span>
                        </div>
                        <p className="font-bold text-slate-800 mb-1">{entry.field} Change</p>
                        <div className="grid grid-cols-2 gap-4">
                           <div className="text-slate-400 line-through truncate">{entry.oldValue}</div>
                           <div className="text-emerald-600 font-bold truncate">{entry.newValue}</div>
                        </div>
                      </div>
                    )) : <p className="text-center py-10 text-slate-400">No version history records found.</p>}
                 </div>
              </div>
            )}

            {activeTab === 'ai' && (
              <div className="space-y-6 animate-fadeIn">
                 {loadingAi ? (
                    <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
                       <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                       <p className="text-slate-400 text-sm font-bold">Consulting Gemini...</p>
                    </div>
                 ) : aiAnalysis ? (
                    <div className="space-y-6">
                       <div className="p-8 bg-indigo-50 rounded-3xl border border-indigo-100">
                          <h4 className="font-bold text-indigo-900 mb-6 uppercase text-[10px] tracking-widest">Analysis</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                             <div className="space-y-3">
                                <p className="text-[10px] font-bold text-emerald-600 uppercase">Strengths</p>
                                {aiAnalysis.strengths?.map((s: string) => (
                                  <div key={s} className="flex items-center gap-2 text-sm text-slate-700">
                                    <i className="fa-solid fa-circle-check text-emerald-500"></i> {s}
                                  </div>
                                ))}
                             </div>
                             <div className="space-y-3">
                                <p className="text-[10px] font-bold text-rose-600 uppercase">Gaps</p>
                                {aiAnalysis.weaknesses?.map((w: string) => (
                                  <div key={w} className="flex items-center gap-2 text-sm text-slate-700">
                                    <i className="fa-solid fa-circle-exclamation text-rose-500"></i> {w}
                                  </div>
                                ))}
                             </div>
                          </div>
                       </div>
                    </div>
                 ) : null}
              </div>
            )}

            {activeTab === 'export' && (
              <div className="space-y-8 animate-fadeIn">
                 <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-200">
                    <h4 className="text-xl font-black text-slate-800 mb-2">Generate Progress Report</h4>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-8">Select fields to include in the PDF document</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
                       <ExportToggle 
                          label="Parental Details" 
                          active={pdfOptions.includeParents} 
                          onClick={() => togglePdfOption('includeParents')} 
                       />
                       <ExportToggle 
                          label="Academic Performance" 
                          active={pdfOptions.includeAcademics} 
                          onClick={() => togglePdfOption('includeAcademics')} 
                       />
                       <ExportToggle 
                          label="Attendance Stats" 
                          active={pdfOptions.includeAttendance} 
                          onClick={() => togglePdfOption('includeAttendance')} 
                       />
                       <ExportToggle 
                          label="Leave History" 
                          active={pdfOptions.includeLeaves} 
                          onClick={() => togglePdfOption('includeLeaves')} 
                       />
                       <ExportToggle 
                          label="Technical Skills" 
                          active={pdfOptions.includeSkills} 
                          onClick={() => togglePdfOption('includeSkills')} 
                       />
                       <ExportToggle 
                          label="Engagement & Activities" 
                          active={pdfOptions.includeActivities} 
                          onClick={() => togglePdfOption('includeActivities')} 
                       />
                       <ExportToggle 
                          label="Communication Portal (PTM)" 
                          active={pdfOptions.includePTM} 
                          onClick={() => togglePdfOption('includePTM')} 
                       />
                    </div>

                    <button 
                       onClick={() => generateStudentPDF(student, pdfOptions)}
                       className="w-full py-6 bg-indigo-600 text-white rounded-3xl font-black text-xs uppercase tracking-[0.3em] shadow-2xl shadow-indigo-200 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3"
                    >
                       <i className="fa-solid fa-file-pdf text-xl"></i>
                       Download Professional Report
                    </button>
                 </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const EngagementSection = ({ title, icon, items, isEditing, onAdd, onRemove }: { title: string, icon: string, items: string[] | undefined, isEditing: boolean, onAdd: () => void, onRemove: (idx: number) => void }) => (
  <Section title={title} icon={icon}>
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {items && items.length > 0 ? items.map((item, i) => (
          <div key={i} className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl font-bold text-xs border border-indigo-100 group">
            {item}
            {isEditing && (
              <button onClick={() => onRemove(i)} className="text-rose-400 hover:text-rose-600 transition-colors">
                <i className="fa-solid fa-circle-xmark"></i>
              </button>
            )}
          </div>
        )) : <p className="text-xs text-slate-400 italic py-2">No records found</p>}
      </div>
      {isEditing && (
        <button onClick={onAdd} className="w-full py-3 border-2 border-dashed border-indigo-200 rounded-2xl text-[10px] font-black uppercase text-indigo-400 hover:bg-indigo-50 transition-all mt-2">
          + Add Entry
        </button>
      )}
    </div>
  </Section>
);

const ExportToggle = ({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${active ? 'bg-white border-indigo-500 shadow-md ring-2 ring-indigo-500/10' : 'bg-slate-100 border-transparent text-slate-400'}`}
  >
    <span className="text-xs font-black uppercase tracking-widest">{label}</span>
    <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${active ? 'bg-indigo-600 text-white' : 'bg-slate-300 text-white'}`}>
       <i className={`fa-solid ${active ? 'fa-check' : 'fa-minus'} text-[10px]`}></i>
    </div>
  </button>
);

export default StudentDetails;
