import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import Layout from '../../components/Layout';
import { useAuth } from '../../context/AuthContext';
import toast, { Toaster } from 'react-hot-toast';

const StaffDashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [deadline, setDeadline] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => {
    api.get('/staff/profile').then(r => { setProfile(r.data); setForm(r.data); });
    api.get('/staff/deadline').then(r => setDeadline(r.data)).catch(() => {});
  }, []);

  const handleSave = async () => {
    try {
      await api.put('/staff/profile', form);
      setProfile(form);
      setEditing(false);
      toast.success('Profile updated!');
    } catch { toast.error('Update failed'); }
  };

  const isExpired = deadline?.deadline && new Date() > new Date(deadline.deadline);

  return (
    <Layout>
      <Toaster />
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Staff Dashboard</h1>

        {/* Deadline Banner */}
        {deadline?.deadline && (
          <div className={`rounded-xl p-4 mb-6 flex items-center gap-3 ${isExpired ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'}`}>
            <span className="text-2xl">{isExpired ? '🔒' : '✅'}</span>
            <div>
              <p className={`font-semibold text-sm ${isExpired ? 'text-red-700' : 'text-green-700'}`}>
                {isExpired ? 'Edit access expired' : 'Edit access active'}
              </p>
              <p className="text-xs text-gray-600">Deadline: {new Date(deadline.deadline).toLocaleString()}</p>
            </div>
          </div>
        )}

        {/* Profile Card */}
        {profile && (
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">My Profile</h2>
              <button onClick={() => editing ? handleSave() : setEditing(true)} className={editing ? 'btn-primary text-sm' : 'btn-secondary text-sm'}>
                {editing ? 'Save Changes' : 'Edit Profile'}
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[['Name', 'name'], ['Department', 'department'], ['Year', 'year'], ['Phone', 'phone'], ['Blood Group', 'bloodGroup'], ['Special Lab', 'specialLabName'], ['Lab Incharge', 'specialLabIncharge']].map(([label, key]) => (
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
        )}
      </div>
    </Layout>
  );
};

export default StaffDashboard;
