import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import Layout from '../../components/Layout';
import { useAuth } from '../../context/AuthContext';
import toast, { Toaster } from 'react-hot-toast';

const ProfileCard = ({ user, onSave }) => {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(user);

  const handleSave = async () => {
    try {
      await api.put('/hod/profile', form);
      onSave();
      setEditing(false);
      toast.success('Profile updated!');
    } catch { toast.error('Update failed'); }
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">HOD Profile</h2>
        <button onClick={() => editing ? handleSave() : setEditing(true)} className={editing ? 'btn-primary text-sm' : 'btn-secondary text-sm'}>
          {editing ? 'Save Changes' : 'Edit Profile'}
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          ['Name', 'name'], ['Department', 'department'], ['Year', 'year'],
          ['Phone', 'phone'], ['Blood Group', 'bloodGroup'],
          ['Special Lab', 'specialLabName'], ['Lab Incharge', 'specialLabIncharge'],
        ].map(([label, key]) => (
          <div key={key}>
            <p className="text-xs font-medium text-gray-500">{label}</p>
            {editing && key !== 'department' ? (
              <input className="input-field mt-1 text-sm" value={form[key] || ''} onChange={e => setForm({ ...form, [key]: e.target.value })} />
            ) : (
              <p className="font-semibold text-gray-800">{form[key] || '—'}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const HODDashboard = () => {
  const { user, token } = useAuth();
  const [profile, setProfile] = useState(null);
  const [staffCount, setStaffCount] = useState(0);
  const [studentCount, setStudentCount] = useState(0);

  const fetchData = async () => {
    try {
      const [pr, sf, st] = await Promise.all([
        api.get('/hod/profile'),
        api.get('/hod/staff'),
        api.get('/hod/students'),
      ]);
      setProfile(pr.data);
      setStaffCount(sf.data.length);
      setStudentCount(st.data.length);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchData(); }, []);

  return (
    <Layout>
      <Toaster />
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">HOD Dashboard</h1>
          <p className="text-gray-500 text-sm">Department: {user?.department}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="card flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-2xl">👨‍🏫</div>
            <div><p className="text-sm text-gray-500">Staff Members</p><p className="text-2xl font-bold">{staffCount}</p></div>
          </div>
          <div className="card flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-2xl">🎓</div>
            <div><p className="text-sm text-gray-500">Students</p><p className="text-2xl font-bold">{studentCount}</p></div>
          </div>
        </div>

        {profile && <ProfileCard user={profile} onSave={fetchData} />}
      </div>
    </Layout>
  );
};

export default HODDashboard;
