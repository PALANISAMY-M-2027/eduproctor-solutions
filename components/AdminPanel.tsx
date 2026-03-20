
import React, { useState } from 'react';
import { Teacher, DEPARTMENTS } from '../types';

interface AdminPanelProps {
  onAddStaff: (teacher: Teacher) => void;
  onSyncCSV: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ onAddStaff, onSyncCSV }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [dept, setDept] = useState('AI&DS');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;
    onAddStaff({
      id: 'T' + Date.now().toString().slice(-4),
      name, 
      email, 
      password: 'password123',
      department: dept,
      assignedStudents: [],
      history: [{
        id: 'H' + Date.now().toString().slice(-4),
        timestamp: new Date().toLocaleString(),
        field: 'Registry',
        oldValue: 'None',
        newValue: 'Staff Created',
        changedBy: 'Admin'
      }]
    });
    setName(''); 
    setEmail('');
  };

  return (
    <div className="space-y-6">
      <div className="bg-indigo-600 p-8 rounded-3xl shadow-xl shadow-indigo-100 flex flex-col md:flex-row items-center justify-between gap-6 text-white">
        <div>
          <h3 className="text-xl font-black uppercase tracking-widest">Database Synchronization</h3>
          <p className="text-indigo-100 text-xs mt-1 font-bold">Export live CSV files reflecting current institutional changes.</p>
        </div>
        <button 
          onClick={onSyncCSV}
          className="bg-white text-indigo-600 px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl hover:scale-105 active:scale-95 transition-all"
        >
          <i className="fa-solid fa-cloud-arrow-down mr-2"></i> Export Live CSVs
        </button>
      </div>

      <div className="bg-white p-8 rounded-3xl border shadow-sm space-y-6">
        <h3 className="text-xl font-bold text-slate-800">Register New Academic Staff</h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase ml-1 tracking-widest">Full Name</label>
            <input placeholder="e.g. Dr. Ramesh" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 font-bold text-sm" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase ml-1 tracking-widest">Institutional Email</label>
            <input placeholder="e.g. ramesh@nec.edu.in" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 font-bold text-sm" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase ml-1 tracking-widest">Department</label>
            <select className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 font-bold text-sm cursor-pointer" value={dept} onChange={e => setDept(e.target.value)}>
              {DEPARTMENTS.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <button className="md:col-span-3 mt-2 bg-slate-900 text-white font-black py-4 rounded-2xl shadow-xl shadow-slate-200 hover:bg-black transition-all active:scale-[0.98] uppercase tracking-[0.2em] text-[10px]">
            Commit Faculty Appointment
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminPanel;
