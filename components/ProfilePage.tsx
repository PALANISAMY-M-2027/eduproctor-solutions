
import React, { useState } from 'react';
import { User, Student, Teacher, UserRole, DEPARTMENTS } from '../types';

interface ProfilePageProps {
  user: User;
  fullData: Student | Teacher | null;
  onSave: (updated: any) => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ user, fullData, onSave }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<any>(fullData);

  if (!fullData) return <div className="text-center p-20 text-slate-400">Loading user profile...</div>;

  const handleSave = () => {
    onSave(formData);
    setIsEditing(false);
  };

  return (
    <div className="max-w-4xl mx-auto animate-fadeIn">
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="h-48 bg-slate-900 relative">
          <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
          <div className="absolute -bottom-16 left-12">
            <div className="relative group">
              <img 
                src={formData.photoUrl || 'https://via.placeholder.com/150'} 
                className="w-32 h-32 rounded-[2rem] border-8 border-white shadow-2xl object-cover bg-white" 
              />
              {isEditing && (
                <div className="absolute inset-0 bg-black/40 rounded-[2rem] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <i className="fa-solid fa-camera text-white text-xl"></i>
                </div>
              )}
            </div>
          </div>
          <div className="absolute bottom-6 right-8">
             {!isEditing ? (
               <button 
                 onClick={() => setIsEditing(true)}
                 className="bg-white/20 backdrop-blur-md text-white px-6 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest border border-white/30 hover:bg-white/30 transition-all"
               >
                 Modify Records
               </button>
             ) : (
               <div className="flex gap-2">
                 <button 
                   onClick={() => { setIsEditing(false); setFormData(fullData); }}
                   className="bg-white/20 backdrop-blur-md text-white px-6 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest border border-white/30 hover:bg-white/30 transition-all"
                 >
                   Discard
                 </button>
                 <button 
                   onClick={handleSave}
                   className="bg-emerald-500 text-white px-6 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-emerald-200 hover:bg-emerald-600 transition-all"
                 >
                   Commit Updates
                 </button>
               </div>
             )}
          </div>
        </div>

        <div className="pt-24 px-12 pb-12 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Display Identity</label>
                {isEditing ? (
                  <input 
                    className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-indigo-500 transition-all" 
                    value={formData.name} 
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                ) : (
                  <p className="text-2xl font-black text-slate-800">{formData.name}</p>
                )}
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Institutional Email</label>
                {isEditing ? (
                  <input 
                    className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-indigo-500 transition-all" 
                    value={formData.email} 
                    onChange={e => setFormData({...formData, email: e.target.value})}
                  />
                ) : (
                  <p className="text-lg font-bold text-slate-600">{formData.email}</p>
                )}
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Phone</label>
                {isEditing ? (
                  <input
                    className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-indigo-500 transition-all"
                    value={formData.phone || ''}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                    placeholder="Mobile number"
                  />
                ) : (
                  <p className="text-lg font-bold text-slate-600">{formData.phone || 'Not Provided'}</p>
                )}
              </div>

              {isEditing && (
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Avatar URL</label>
                  <input 
                    className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-indigo-500 transition-all" 
                    placeholder="Link to image..."
                    value={formData.photoUrl || ''} 
                    onChange={e => setFormData({...formData, photoUrl: e.target.value})}
                  />
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Registry ID</label>
                <p className="text-lg font-black text-indigo-600 bg-indigo-50 inline-block px-4 py-1 rounded-full">{formData.id}</p>
              </div>

              {user.role === UserRole.TEACHER && (
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Academic Department</label>
                  {isEditing ? (
                    <select 
                      className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-indigo-500 transition-all"
                      value={(formData as Teacher).department}
                      onChange={e => setFormData({...formData, department: e.target.value})}
                    >
                      {DEPARTMENTS.map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  ) : (
                    <p className="text-lg font-bold text-slate-600">{(formData as Teacher).department} Department</p>
                  )}
                </div>
              )}

              {user.role === UserRole.STUDENT && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Father's Name</label>
                    {isEditing ? (
                      <input 
                        className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold" 
                        value={(formData as Student).parents.fatherName} 
                        onChange={e => setFormData({...formData, parents: {...(formData as Student).parents, fatherName: e.target.value}})}
                      />
                    ) : (
                      <p className="text-sm font-bold text-slate-600">{(formData as Student).parents.fatherName}</p>
                    )}
                    {isEditing ? (
                      <input className="w-full p-2 mt-2 bg-slate-50 border border-slate-100 rounded-xl text-sm" value={(formData as Student).parents.fatherContact || ''} onChange={e => setFormData({...formData, parents: {...(formData as Student).parents, fatherContact: e.target.value}})} placeholder="Father Phone" />
                    ) : (
                      <p className="text-sm text-slate-500 mt-1">{(formData as Student).parents.fatherContact || 'No contact provided'}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Mother's Name</label>
                    {isEditing ? (
                      <input 
                        className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold" 
                        value={(formData as Student).parents.motherName} 
                        onChange={e => setFormData({...formData, parents: {...(formData as Student).parents, motherName: e.target.value}})}
                      />
                    ) : (
                      <p className="text-sm font-bold text-slate-600">{(formData as Student).parents.motherName}</p>
                    )}
                    {isEditing ? (
                      <input className="w-full p-2 mt-2 bg-slate-50 border border-slate-100 rounded-xl text-sm" value={(formData as Student).parents.motherContact || ''} onChange={e => setFormData({...formData, parents: {...(formData as Student).parents, motherContact: e.target.value}})} placeholder="Mother Phone" />
                    ) : (
                      <p className="text-sm text-slate-500 mt-1">{(formData as Student).parents.motherContact || 'No contact provided'}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
