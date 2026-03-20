
import React from 'react';
import { UserRole, Student, Teacher } from '../types';
import StatCard from './StatCard';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from 'recharts';

interface DashboardProps {
  role: UserRole;
  students: Student[];
  teachers: Teacher[];
}

const Dashboard: React.FC<DashboardProps> = ({ role, students, teachers }) => {
  const calculateAttendancePct = (s: Student) => {
    const vals = Object.values(s.attendance) as number[];
    return vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  };

  const avgAttendance = students.length > 0 
    ? students.reduce((acc, s) => acc + calculateAttendancePct(s), 0) / students.length 
    : 0;

  const avgGpa = students.length > 0 
    ? students.reduce((acc, s) => {
        const lastRecord = s.academicRecords[s.academicRecords.length - 1];
        return acc + (lastRecord ? lastRecord.gpa : 0);
      }, 0) / students.length 
    : 0;

  const totalSkillMedals = students.reduce((acc, s) => acc + s.skillrack.medals, 0);

  const attendanceChartData = [
    { name: 'Jan', avg: 85 },
    { name: 'Feb', avg: 82 },
    { name: 'Mar', avg: 78 },
  ];

  const skillData = students.map(s => ({
    name: s.name,
    medals: s.skillrack.medals
  })).sort((a, b) => b.medals - a.medals).slice(0, 5);

  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b'];

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Students" value={students.length} icon="fa-user-graduate" color="bg-indigo-500" />
        <StatCard title="Avg. Attendance" value={`${avgAttendance.toFixed(1)}%`} icon="fa-calendar-check" color="bg-emerald-500" trend="2.5%" trendUp />
        <StatCard title="Avg. GPA" value={avgGpa.toFixed(2)} icon="fa-graduation-cap" color="bg-blue-500" />
        <StatCard title="Skill Medals" value={totalSkillMedals} icon="fa-medal" color="bg-amber-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-800">Monthly Attendance</h3>
            <span className="text-xs font-medium px-2 py-1 bg-slate-100 rounded text-slate-500">Average</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                   cursor={{fill: '#f8fafc'}}
                   contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="avg" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
           <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-800">Skillrack Leaders</h3>
            <span className="text-xs font-medium px-2 py-1 bg-amber-50 rounded text-amber-600">Medal Count</span>
          </div>
          <div className="h-64">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={skillData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="medals"
                  >
                    {skillData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  />
                </PieChart>
             </ResponsiveContainer>
             <div className="flex flex-wrap justify-center gap-4 mt-2">
                {skillData.map((s, i) => (
                  <div key={s.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[i % COLORS.length]}}></div>
                    <span className="text-xs text-slate-600">{s.name}</span>
                  </div>
                ))}
             </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-800">Student Attendance Summary</h3>
          <span className="text-[10px] font-black uppercase text-slate-400">Real-time Stats</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Student Name</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Department</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Year</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Attendance Percentage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map(s => {
                const pct = calculateAttendancePct(s);
                return (
                  <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={s.photoUrl} className="w-8 h-8 rounded-lg object-cover" />
                        <span className="text-sm font-semibold text-slate-700">{s.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 font-medium">{s.department}</td>
                    <td className="px-6 py-4 text-sm text-slate-600 text-center font-bold">{s.year}</td>
                    <td className="px-6 py-4 text-right">
                       <div className="flex items-center justify-end gap-3">
                          <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                             <div className={`h-full ${pct >= 75 ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{ width: `${pct}%` }}></div>
                          </div>
                          <span className={`text-sm font-black ${pct >= 75 ? 'text-emerald-600' : 'text-rose-600'}`}>{pct.toFixed(1)}%</span>
                       </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
