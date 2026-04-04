import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import Layout from '../../components/Layout';
import toast, { Toaster } from 'react-hot-toast';

const HODDeadlines = () => {
  const [staff, setStaff] = useState([]);
  const [deadlines, setDeadlines] = useState([]);
  const [selected, setSelected] = useState('');
  const [deadline, setDeadline] = useState('');

  useEffect(() => {
    api.get('/hod/staff').then(r => setStaff(r.data));
    api.get('/hod/deadlines').then(r => setDeadlines(r.data));
  }, []);

  const getDeadline = (staffId) => deadlines.find(d => d.staff?._id === staffId);

  const handleSet = async () => {
    if (!selected || !deadline) return toast.error('Select staff and deadline');
    try {
      await api.post('/hod/deadline', { staffId: selected, deadline });
      toast.success('Deadline set!');
      const res = await api.get('/hod/deadlines');
      setDeadlines(res.data);
      setSelected(''); setDeadline('');
    } catch { toast.error('Failed'); }
  };

  return (
    <Layout>
      <Toaster />
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Set Edit Deadlines</h1>

        <div className="card mb-6">
          <h2 className="font-semibold text-gray-700 mb-4">Set New Deadline</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <label className="label">Staff Member</label>
              <select className="input-field" value={selected} onChange={e => setSelected(e.target.value)}>
                <option value="">Select Staff</option>
                {staff.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Deadline</label>
              <input type="datetime-local" className="input-field" value={deadline} onChange={e => setDeadline(e.target.value)} />
            </div>
            <button onClick={handleSet} className="btn-primary">Set Deadline</button>
          </div>
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-700 mb-4">Current Deadlines</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-600">Staff</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-600">Deadline</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((s, i) => {
                const dl = getDeadline(s._id);
                const expired = dl && new Date() > new Date(dl.deadline);
                return (
                  <tr key={s._id} className={i%2===0?'bg-gray-50':''}>
                    <td className="py-3 px-4 font-medium">{s.name}</td>
                    <td className="py-3 px-4">{dl ? new Date(dl.deadline).toLocaleString() : <span className="text-gray-400">Not set</span>}</td>
                    <td className="py-3 px-4 text-center">
                      {dl ? (
                        <span className={`text-xs px-2 py-0.5 rounded-full ${expired ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                          {expired ? 'Expired' : 'Active'}
                        </span>
                      ) : <span className="text-xs text-gray-400">—</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
};

export default HODDeadlines;
