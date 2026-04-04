import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import Layout from '../../components/Layout';
import toast, { Toaster } from 'react-hot-toast';

const ManageStaff = () => {
  const [staff, setStaff] = useState([]);
  const [deadlines, setDeadlines] = useState([]);
  const [editStaff, setEditStaff] = useState(null);
  const [form, setForm] = useState({});
  const [deadlineModal, setDeadlineModal] = useState(null);
  const [deadline, setDeadline] = useState('');

  useEffect(() => {
    fetchStaff();
    fetchDeadlines();
  }, []);

  const fetchStaff = async () => {
    const res = await api.get('/hod/staff');
    setStaff(res.data);
  };

  const fetchDeadlines = async () => {
    const res = await api.get('/hod/deadlines');
    setDeadlines(res.data);
  };

  const getDeadline = (staffId) => {
    const dl = deadlines.find(d => d.staff?._id === staffId);
    return dl ? new Date(dl.deadline).toLocaleDateString() : 'Not set';
  };

  const isExpired = (staffId) => {
    const dl = deadlines.find(d => d.staff?._id === staffId);
    return dl && new Date() > new Date(dl.deadline);
  };

  const handleEdit = (s) => { setEditStaff(s); setForm({ name: s.name, phone: s.phone || '', bloodGroup: s.bloodGroup || '', specialLabName: s.specialLabName || '', specialLabIncharge: s.specialLabIncharge || '' }); };

  const handleSave = async () => {
    try {
      await api.put(`/hod/staff/${editStaff._id}`, form);
      toast.success('Staff updated!');
      setEditStaff(null);
      fetchStaff();
    } catch { toast.error('Update failed'); }
  };

  const handleSetDeadline = async () => {
    try {
      await api.post('/hod/deadline', { staffId: deadlineModal, deadline });
      toast.success('Deadline set!');
      setDeadlineModal(null);
      fetchDeadlines();
    } catch { toast.error('Failed to set deadline'); }
  };

  return (
    <Layout>
      <Toaster />
      <div className="max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Manage Staff</h1>

        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-600">Name</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-600">Email</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-600">Phone</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-600">Special Lab</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-600">Edit Deadline</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((s, i) => (
                <tr key={s._id} className={i % 2 === 0 ? 'bg-gray-50' : ''}>
                  <td className="py-3 px-4 font-medium">{s.name}</td>
                  <td className="py-3 px-4 text-gray-600">{s.email}</td>
                  <td className="py-3 px-4">{s.phone || '—'}</td>
                  <td className="py-3 px-4">{s.specialLabName || '—'}</td>
                  <td className="py-3 px-4">
                    <span className={`text-xs px-2 py-0.5 rounded ${isExpired(s._id) ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                      {getDeadline(s._id)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center flex gap-2 justify-center">
                    <button onClick={() => handleEdit(s)} className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded hover:bg-yellow-200">Edit</button>
                    <button onClick={() => { setDeadlineModal(s._id); setDeadline(''); }} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200">Set Deadline</button>
                  </td>
                </tr>
              ))}
              {!staff.length && <tr><td colSpan={6} className="text-center py-8 text-gray-400">No staff found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editStaff && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-bold mb-4">Edit Staff: {editStaff.name}</h2>
            <div className="space-y-3">
              {[['Name', 'name'], ['Phone', 'phone'], ['Blood Group', 'bloodGroup'], ['Special Lab', 'specialLabName'], ['Lab Incharge', 'specialLabIncharge']].map(([label, key]) => (
                <div key={key}><label className="label text-sm">{label}</label><input className="input-field" value={form[key] || ''} onChange={e => setForm({ ...form, [key]: e.target.value })} /></div>
              ))}
              <div className="flex gap-3 pt-2">
                <button onClick={handleSave} className="btn-primary flex-1">Save</button>
                <button onClick={() => setEditStaff(null)} className="btn-secondary flex-1">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Deadline Modal */}
      {deadlineModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm">
            <h2 className="text-lg font-bold mb-4">Set Edit Deadline</h2>
            <label className="label">Deadline Date & Time</label>
            <input type="datetime-local" className="input-field mb-4" value={deadline} onChange={e => setDeadline(e.target.value)} />
            <div className="flex gap-3">
              <button onClick={handleSetDeadline} className="btn-primary flex-1">Set Deadline</button>
              <button onClick={() => setDeadlineModal(null)} className="btn-secondary flex-1">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default ManageStaff;
