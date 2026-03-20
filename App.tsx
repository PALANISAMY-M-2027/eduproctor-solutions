
import React, { useState, useRef, useMemo, useEffect } from 'react';
import { User, UserRole, Student, Teacher, HistoryEntry, PTMLog, DEPARTMENTS } from './types';
import { INITIAL_STUDENTS_CSV, INITIAL_TEACHERS_CSV, ADMIN_CREDENTIALS } from './data/mockData';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import StudentDetails from './components/StudentDetails';
import AdminPanel from './components/AdminPanel';
import ProfilePage from './components/ProfilePage';
import GeminiBot from './components/GeminiBot';
import { predictPlacement } from './services/geminiService';
// Added downloadCSV to the imports
import { downloadCSV, parseCSVData, studentsToCSV, teachersToCSV } from './utils/csvHelper';
import collegeLogo from './p1.jpg';

const App: React.FC = () => {
  // State Initialization from CSV
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('nec_students_csv');
    return parseCSVData(saved || INITIAL_STUDENTS_CSV);
  });
  
  const [teachers, setTeachers] = useState<Teacher[]>(() => {
    const saved = localStorage.getItem('nec_teachers_csv');
    return parseCSVData(saved || INITIAL_TEACHERS_CSV);
  });

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  // Filtering & Sorting State
  const [studentSort, setStudentSort] = useState<'name_asc' | 'name_desc' | 'id_asc' | 'id_desc'>('name_asc');
  const [filterDept, setFilterDept] = useState<string>('All');
  const [filterYear, setFilterYear] = useState<string>('All');
  const [filterProctor, setFilterProctor] = useState<string>('All');

  // collegeLogo imported from ./p1.jpg

  // Dynamic CSV Sync Engine
  // Automatically serializes state to CSV and saves to "Virtual Disk" on any change
  useEffect(() => {
    const timer = setTimeout(() => {
      const stdCsv = studentsToCSV(students);
      const teaCsv = teachersToCSV(teachers);
      localStorage.setItem('nec_students_csv', stdCsv);
      localStorage.setItem('nec_teachers_csv', teaCsv);
      console.log('Database Synced to CSV Virtual File System');
    }, 500); // Debounce to prevent excessive serialization
    return () => clearTimeout(timer);
  }, [students, teachers]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const emailTrim = loginEmail.trim().toLowerCase();
    const pwd = String(loginPassword);

    if (emailTrim === (ADMIN_CREDENTIALS.email || '').trim().toLowerCase() && pwd === String(ADMIN_CREDENTIALS.password)) {
      setCurrentUser({ id: 'ADM1', name: 'Super Admin', email: loginEmail.trim(), role: UserRole.ADMIN });
      return;
    }

    const teacher = teachers.find(t => (t.email || '').trim().toLowerCase() === emailTrim && String((t as any).password) === pwd);
    if (teacher) {
      setCurrentUser({ id: teacher.id, name: teacher.name, role: UserRole.TEACHER, email: teacher.email, photoUrl: teacher.photoUrl });
      return;
    }

    const student = students.find(s => (s.email || '').trim().toLowerCase() === emailTrim && String((s as any).password) === pwd);
    if (student) {
      setCurrentUser({ id: student.id, name: student.name, role: UserRole.STUDENT, email: student.email, photoUrl: student.photoUrl });
      return;
    }
    alert("Invalid Identity or Password. Authentication failed.");
  };

  const createHistory = (field: string, oldVal: any, newVal: any): HistoryEntry => ({
    id: 'H' + Math.random().toString(36).substr(2, 9),
    timestamp: new Date().toLocaleString(),
    field,
    oldValue: typeof oldVal === 'object' ? JSON.stringify(oldVal) : String(oldVal),
    newValue: typeof newVal === 'object' ? JSON.stringify(newVal) : String(newVal),
    changedBy: currentUser?.name || 'System'
  });

  const handleAddStudent = () => {
    if (!currentUser) return;
    const name = prompt("Enter Student Full Name:");
    const email = prompt("Enter Student Academic Email:");
    const dept = prompt(`Enter Department (${DEPARTMENTS.join(', ')}):`, "AI&DS");
    const year = parseInt(prompt("Enter Current Year (1-4):", "1") || "1");
    if (!name || !email) return;

    let proctorId = '';
    if (currentUser.role === UserRole.TEACHER) proctorId = currentUser.id;
    else {
      const proctorOptions = teachers.map(t => `${t.id}: ${t.name}`).join('\n');
      const selectedId = prompt(`Select Proctor ID:\n\n${proctorOptions}`);
      if (!selectedId) return;
      proctorId = selectedId;
    }

    const studentId = 'S' + Math.floor(Math.random() * 9000 + 1000);
    const newStudent: Student = {
      id: studentId,
      name,
      email,
      password: 'password123',
      year: year,
      department: dept || 'AI&DS',
      photoUrl: `https://picsum.photos/seed/${studentId}/200`,
      proctorId: proctorId,
      parents: { fatherName: '', motherName: '', fatherContact: '', motherContact: '' },
      academicRecords: [{ semester: 1, gpa: 0, credits: 0, backlogs: 0, internalMarks: {}, externalMarks: {} }],
      attendance: { 'Current': 100 },
      skillrack: { medals: 0, level: 1, totalSolved: 0, dcCount: 0, dtCount: 0, tracksSolved: 0, tutorialsSolved: 0, levelBreakdown: [0,0,0,0,0,0], languages: {} },
      internships: [], achievements: [], competitions: [], workshops: [], coCurricular: [], extraCurricular: [], ptmLogs: [], leaves: [],
      nptel: [],
      history: [createHistory('Creation', 'None', `Initial registration`)]
    };

    setStudents(prev => [...prev, newStudent]);
    setTeachers(prev => prev.map(t => t.id === proctorId ? { ...t, assignedStudents: [...(t.assignedStudents || []), studentId] } : t));
  };

  const getVisibleStudents = () => {
    if (!currentUser) return [];
    let list = [...students];
    if (currentUser.role === UserRole.TEACHER) {
      const teacher = teachers.find(t => t.id === currentUser.id);
      if (teacher) list = students.filter(s => (teacher.assignedStudents || []).includes(s.id));
    } else if (currentUser.role === UserRole.STUDENT) {
      list = students.filter(s => s.id === currentUser.id);
    }
    if (filterDept !== 'All') list = list.filter(s => s.department === filterDept);
    if (filterYear !== 'All') list = list.filter(s => s.year === parseInt(filterYear));
    if (currentUser.role === UserRole.ADMIN && filterProctor !== 'All') list = list.filter(s => s.proctorId === filterProctor);

    return list.sort((a, b) => {
      if (studentSort === 'name_asc') return a.name.localeCompare(b.name);
      if (studentSort === 'name_desc') return b.name.localeCompare(a.name);
      if (studentSort === 'id_asc') return a.id.localeCompare(b.id);
      if (studentSort === 'id_desc') return b.id.localeCompare(a.id);
      return 0;
    });
  };

  const visibleStudents = getVisibleStudents();

  const allHistory = useMemo(() => {
    const studentHist = students.flatMap(s => (s.history || []).map(h => ({ ...h, entityName: s.name, entityType: 'Student' })));
    const teacherHist = teachers.flatMap(t => (t.history || []).map(h => ({ ...h, entityName: t.name, entityType: 'Teacher' })));
    return [...studentHist, ...teacherHist].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [students, teachers]);

  const handleUpdateStudent = (updatedStudent: Student) => {
    setStudents(prev => prev.map(s => s.id === updatedStudent.id ? updatedStudent : s));
    if (selectedStudent?.id === updatedStudent.id) setSelectedStudent(updatedStudent);
  };

  const handleDeleteStudent = (studentId: string) => {
    setStudents(prev => prev.filter(s => s.id !== studentId));
    // Remove from any teacher assignment lists
    setTeachers(prev => prev.map(t => ({ ...t, assignedStudents: (t.assignedStudents || []).filter(id => id !== studentId) })));
    if (selectedStudent?.id === studentId) setSelectedStudent(null);
  };

  const handleDeleteTeacher = (teacherId: string) => {
    if (!window.confirm('Delete this teacher and unassign their students?')) return;
    // Remove teacher
    setTeachers(prev => prev.filter(t => t.id !== teacherId));
    // Unassign proctorId for students who had this teacher
    setStudents(prev => prev.map(s => s.proctorId === teacherId ? { ...s, proctorId: '' } : s));
  };

  const renderView = () => {
    if (!currentUser) return null;
    switch (currentView) {
      case 'dashboard': return <Dashboard role={currentUser.role} students={visibleStudents} teachers={teachers} />;
      case 'audit':
        return currentUser.role === UserRole.ADMIN ? (
          <div className="space-y-6 animate-fadeIn">
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Institutional Audit Logs</h2>
            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden p-8 space-y-4 max-h-[70vh] overflow-y-auto">
              {allHistory.map((entry, idx) => (
                <div key={idx} className="p-4 bg-slate-50 rounded-2xl flex items-center justify-between border border-slate-100">
                   <div>
                      <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{entry.timestamp}</p>
                      <p className="font-bold text-slate-800 text-sm">{entry.entityName} • {entry.field}</p>
                      <p className="text-[10px] text-slate-400 mt-1 italic">{entry.oldValue} ➔ {entry.newValue}</p>
                   </div>
                   <span className="text-[10px] font-bold px-3 py-1 bg-white border rounded-full text-slate-500 uppercase">{entry.changedBy}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null;
      case 'students':
        return (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">Student Directory</h2>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Registry matching your access criteria</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {currentUser.role === UserRole.ADMIN && (
                  <select className="bg-white border rounded-xl px-4 py-2 text-xs font-bold outline-none focus:ring-2 ring-indigo-500/10 cursor-pointer" value={filterProctor} onChange={e => setFilterProctor(e.target.value)}>
                    <option value="All">All Proctors</option>
                    {teachers.map(t => <option key={t.id} value={t.id}>Tutor: {t.name}</option>)}
                  </select>
                )}
                <select className="bg-white border rounded-xl px-4 py-2 text-xs font-bold outline-none focus:ring-2 ring-indigo-500/10" value={studentSort} onChange={e => setStudentSort(e.target.value as any)}>
                  <option value="name_asc">Name (A-Z)</option>
                  <option value="name_desc">Name (Z-A)</option>
                  <option value="id_asc">ID (Low-High)</option>
                  <option value="id_desc">ID (High-Low)</option>
                </select>
                <select className="bg-white border rounded-xl px-4 py-2 text-xs font-bold outline-none focus:ring-2 ring-indigo-500/10" value={filterDept} onChange={e => setFilterDept(e.target.value)}>
                  <option value="All">All Departments</option>
                  {DEPARTMENTS.sort().map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <select className="bg-white border rounded-xl px-4 py-2 text-xs font-bold outline-none focus:ring-2 ring-indigo-500/10" value={filterYear} onChange={e => setFilterYear(e.target.value)}>
                  <option value="All">All Years</option>
                  <option value="1">1st Year</option><option value="2">2nd Year</option><option value="3">3rd Year</option><option value="4">4th Year</option>
                </select>
                {(currentUser.role !== UserRole.STUDENT) && (
                  <button onClick={handleAddStudent} className="bg-slate-900 text-white px-5 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all">+ Add Student</button>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleStudents.map(s => (
                <div key={s.id} onClick={() => setSelectedStudent(s)} className="p-6 bg-white border border-slate-100 rounded-[2rem] cursor-pointer hover:shadow-2xl transition-all group border-b-4 border-b-transparent hover:border-b-indigo-500">
                   <div className="flex items-center gap-5">
                      <img src={s.photoUrl} className="w-16 h-16 rounded-2xl object-cover shadow-lg group-hover:scale-110 transition-transform" />
                      <div>
                         <h4 className="font-black text-slate-800 text-lg leading-tight">{s.name}</h4>
                         <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">{s.id} | {s.department} | Year {s.year}</p>
                         <p className="text-[8px] text-indigo-500 font-bold uppercase mt-1">Tutor: {teachers.find(t => t.id === s.proctorId)?.name || 'N/A'}</p>
                      </div>
                   </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'profile':
        return <ProfilePage user={currentUser} fullData={(currentUser.role === UserRole.STUDENT ? students.find(s => s.id === currentUser.id) : teachers.find(t => t.id === currentUser.id)) || null} onSave={(updated) => {
          if (currentUser.role === UserRole.STUDENT) handleUpdateStudent(updated);
          else {
             setTeachers(prev => prev.map(t => t.id === updated.id ? updated : t));
             setCurrentUser({ ...currentUser, name: updated.name, photoUrl: updated.photoUrl });
          }
        }} />;
      case 'records':
        return (
          <div className="space-y-6 animate-fadeIn">
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Academic Transcripts</h2>
            <div className="bg-white rounded-[2rem] border border-slate-100 overflow-hidden shadow-sm">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Student</th>
                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Current GPA</th>
                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Backlogs</th>
                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleStudents.map(s => (
                    <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-8 py-6 font-bold text-slate-700">{s.name}</td>
                      <td className="px-8 py-6 font-black text-indigo-600">{s.academicRecords[s.academicRecords.length-1]?.gpa || 'N/A'}</td>
                      <td className="px-8 py-6 font-bold text-rose-500">{s.academicRecords[s.academicRecords.length-1]?.backlogs || 0}</td>
                      <td className="px-8 py-6"><button onClick={() => setSelectedStudent(s)} className="text-[10px] font-black uppercase text-indigo-500 hover:underline">View Transcript</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'ptm':
        return (
          <div className="space-y-8 animate-fadeIn">
             <div className="flex justify-between items-center">
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">PTM Communication Log</h2>
             </div>
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {visibleStudents.map(s => (
                  <div key={s.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col hover:shadow-xl transition-all">
                     <div className="flex items-center gap-4 mb-8">
                        <img src={s.photoUrl} className="w-16 h-16 rounded-[1.25rem] object-cover border-4 border-slate-50 shadow-lg" />
                        <div><h4 className="font-black text-slate-800 text-xl leading-tight">{s.name}</h4><p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{s.id}</p></div>
                     </div>
                     <div className="flex-1 space-y-4">
                        {(s.ptmLogs || []).length > 0 ? [...s.ptmLogs].reverse().map((log, i) => (
                           <div key={log.id || i} className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                              <span className="text-[9px] font-black uppercase tracking-widest text-indigo-600 bg-white px-3 py-1 rounded-full shadow-sm">{log.date}</span>
                              <p className="mt-2 text-slate-600 text-xs leading-relaxed font-medium italic">"{log.suggestion}"</p>
                           </div>
                        )) : <div className="text-center py-10 bg-slate-50 rounded-[2rem] text-slate-400 text-[10px] font-black uppercase tracking-widest">No logs registered</div>}
                     </div>
                     {currentUser.role === UserRole.TEACHER && (
                        <button onClick={() => {
                          const msg = prompt("New parent suggestion log:");
                          if(msg) {
                            const newLog: PTMLog = { id: 'PTM'+Math.random().toString(36).substr(2,9), date: new Date().toLocaleDateString(), teacherId: currentUser.id, studentId: s.id, suggestion: msg, parentFeedback: '' };
                            handleUpdateStudent({ ...s, ptmLogs: [...(s.ptmLogs || []), newLog] });
                          }
                        }} className="mt-6 w-full py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest"> + New Communication Log </button>
                     )}
                  </div>
                ))}
             </div>
          </div>
        );
      case 'placement':
        return <div className="grid grid-cols-1 md:grid-cols-3 gap-8">{visibleStudents.map(s => <PlacementCard key={s.id} student={s} />)}</div>;
      case 'teachers':
        return currentUser.role === UserRole.ADMIN ? (
          <div className="space-y-6">
            <AdminPanel 
              onAddStaff={(t) => setTeachers(prev => [...prev, t])} 
              onSyncCSV={() => {
                const stdCsv = localStorage.getItem('nec_students_csv') || INITIAL_STUDENTS_CSV;
                const teaCsv = localStorage.getItem('nec_teachers_csv') || INITIAL_TEACHERS_CSV;
                downloadCSV(stdCsv, 'nec_students_live_database.csv');
                downloadCSV(teaCsv, 'nec_teachers_live_database.csv');
              }}
            />
            <div className="bg-white p-8 rounded-3xl border border-slate-100 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {teachers.map(t => (
                 <div key={t.id} className="p-4 bg-slate-50 rounded-2xl flex items-center gap-4 justify-between">
                    <div className="flex items-center gap-4">
                      <img src={t.photoUrl || `https://picsum.photos/seed/${t.id}/200`} className="w-12 h-12 rounded-xl object-cover" />
                      <div><p className="font-bold text-slate-800 text-sm">{t.name}</p><p className="text-[10px] text-slate-400 font-black uppercase">{t.department}</p></div>
                    </div>
                    {currentUser.role === UserRole.ADMIN && (
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleDeleteTeacher(t.id)} className="px-3 py-2 bg-rose-500 text-white rounded-xl text-xs font-black">Delete</button>
                      </div>
                    )}
                 </div>
               ))}
            </div>
          </div>
        ) : null;
      default: return null;
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-60 bg-indigo-500/10 blur-[150px] rounded-full animate-pulse"></div>
        <div className="w-full max-w-md bg-white/95 backdrop-blur-2xl rounded-[3rem] shadow-2xl p-12 space-y-10 animate-fadeIn relative z-10 border border-white/20">
          <div className="text-center">
            <div className="w-24 h-24 bg-white rounded-[2rem] flex items-center justify-center p-2 mx-auto mb-6 shadow-2xl border border-slate-100 overflow-hidden">
               <img src={collegeLogo} alt="NEC Logo" className="w-full h-full object-contain" />
            </div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight leading-none uppercase">National Engineering College</h1>
            <p className="text-slate-400 font-black text-[9px] mt-3 uppercase tracking-[0.4em]">Digital Identity Gateway</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-4">
              <div className="relative group">
                 <i className="fa-solid fa-envelope absolute left-5 top-1/2 -translate-y-1/2 text-slate-300"></i>
                 <input type="email" placeholder="Institutional Email" required className="w-full p-5 pl-14 bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] outline-none focus:border-indigo-500 transition-all font-bold text-slate-700" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} />
              </div>
              <div className="relative group">
                 <i className="fa-solid fa-lock absolute left-5 top-1/2 -translate-y-1/2 text-slate-300"></i>
                 <input type="password" placeholder="User Password" required className="w-full p-5 pl-14 bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] outline-none focus:border-indigo-500 transition-all font-bold text-slate-700" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} />
              </div>
            </div>
            <button className="w-full p-6 bg-slate-900 text-white font-black rounded-[1.5rem] shadow-2xl hover:bg-black transition-all uppercase tracking-[0.2em] text-xs">Verify Credentials</button>
          </form>
          <div className="text-center"><p className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-3">Authorized Access Only</p></div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Layout user={currentUser} onLogout={() => setCurrentUser(null)} onSwitchRole={() => {}} currentView={currentView} onNavigate={setCurrentView}>
        <div className="max-w-7xl mx-auto pb-24 px-6">{renderView()}</div>
        <GeminiBot systemData={{ students, teachers }} />
      </Layout>
      {selectedStudent && <StudentDetails
        student={selectedStudent}
        userRole={currentUser.role}
        onClose={() => setSelectedStudent(null)}
        onUpdate={handleUpdateStudent}
        onDelete={handleDeleteStudent}
        canDelete={currentUser.role === UserRole.TEACHER && selectedStudent.proctorId === currentUser.id}
      />}
    </>
  );
};

const PlacementCard: React.FC<{ student: Student }> = ({ student }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const runPredict = async () => {
    setLoading(true);
    const res = await predictPlacement(student);
    setData(res);
    setLoading(false);
  };
  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-2xl transition-all duration-500 group relative overflow-hidden">
      <div className="flex items-center gap-5 mb-8">
        <img src={student.photoUrl} className="w-16 h-16 rounded-[1.25rem] object-cover border-4 border-slate-50 shadow-xl" />
        <div><h4 className="font-black text-slate-800 text-xl leading-tight">{student.name}</h4><p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">Industry readiness audit</p></div>
      </div>
      {!data ? (
        <button onClick={runPredict} disabled={loading} className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] hover:bg-black transition-all">{loading ? 'Consulting Gemini...' : 'Analyze Industry Readiness'}</button>
      ) : (
        <div className="space-y-4 animate-fadeIn">
          <div className="flex justify-between items-end"><p className="text-4xl font-black text-slate-800">{data.score}%</p><span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${data.score > 70 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>{data.score > 70 ? 'Industry Ready' : 'In Training'}</span></div>
          <p className="text-xs font-bold text-slate-500 italic">"{data.status}"</p>
        </div>
      )}
    </div>
  );
};

export default App;
