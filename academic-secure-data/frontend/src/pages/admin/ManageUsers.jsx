import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../api/axios';
import Layout from '../../components/Layout';
import toast, { Toaster } from 'react-hot-toast';

const DEPTS = ['ECE', 'CSE', 'MECH', 'EEE', 'CIVIL', 'IT', 'AIDS', 'AIML'];
const ROLES = ['student', 'staff', 'hod', 'admin'];

const emptyForm = { name: '', email: '', password: '', role: 'student', department: 'ECE', year: 1, phone: '', bloodGroup: '', rollNo: '', specialLabName: '', specialLabIncharge: '' };

const ManageUsers = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const filters = {
    year: searchParams.get('year') || '',
    department: searchParams.get('department') || '',
    role: searchParams.get('role') || '',
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams(Object.fromEntries(Object.entries(filters).filter(([, v]) => v)));
      const res = await api.get(`/admin/users?${params}`);
      setUsers(res.data);
    } catch (err) { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, [searchParams]);

  const handleFilter = (key, val) => {
    const newParams = new URLSearchParams(searchParams);
    if (val) newParams.set(key, val); else newParams.delete(key);
    setSearchParams(newParams);
  };

  const openAdd = () => { setEditUser(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (u) => {
    setEditUser(u);
    setForm({ name: u.name, email: u.email, password: '', role: u.role, department: u.department, year: u.year || 1, phone: u.phone || '', bloodGroup: u.bloodGroup || '', rollNo: u.rollNo || '', specialLabName: u.specialLabName || '', specialLabIncharge: u.specialLabIncharge || '' });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this user?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success('User deleted');
      fetchUsers();
    } catch { toast.error('Delete failed'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editUser) {
        const updates = { ...form };
        if (!updates.password) delete updates.password;
        await api.put(`/admin/users/${editUser._id}`, updates);
        toast.success('User updated');
      } else {
        await api.post('/admin/users', form);
        toast.success('User added');
      }
      setShowModal(false);
      fetchUsers();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const roleBadge = { student: 'bg-green-100 text-green-700', staff: 'bg-blue-100 text-blue-700', hod: 'bg-purple-100 text-purple-700', admin: 'bg-red-100 text-red-700' };

  return (
    <Layout>
      <Toaster />
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Manage Users</h1>
            <p className="text-gray-500 text-sm">{users.length} users found</p>
          </div>
          <button onClick={openAdd} className="btn-primary">+ Add User</button>
        </div>

        {/* Filters */}
        <div className="card mb-4">
          <div className="flex flex-wrap gap-3">
            <div>
              <label className="label text-xs">Year</label>
              <select className="input-field text-sm w-28" value={filters.year} onChange={e => handleFilter('year', e.target.value)}>
                <option value="">All Years</option>
                {[1,2,3,4].map(y => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </div>
            <div>
              <label className="label text-xs">Department</label>
              <select className="input-field text-sm w-32" value={filters.department} onChange={e => handleFilter('department', e.target.value)}>
                <option value="">All Depts</option>
                {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="label text-xs">Role</label>
              <select className="input-field text-sm w-28" value={filters.role} onChange={e => handleFilter('role', e.target.value)}>
                <option value="">All Roles</option>
                {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="card overflow-x-auto">
          {loading ? <div className="text-center py-8 text-gray-500">Loading...</div> : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-600">Name</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600">Email</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600">Role</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600">Dept</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600">Year</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u, i) => (
                  <tr key={u._id} className={i % 2 === 0 ? 'bg-gray-50' : ''}>
                    <td className="py-3 px-4 font-medium">{u.name}</td>
                    <td className="py-3 px-4 text-gray-600">{u.email}</td>
                    <td className="py-3 px-4"><span className={`badge-role ${roleBadge[u.role]}`}>{u.role}</span></td>
                    <td className="py-3 px-4">{u.department}</td>
                    <td className="py-3 px-4">{u.year || '-'}</td>
                    <td className="py-3 px-4 text-center flex gap-2 justify-center">
                      <button onClick={() => openEdit(u)} className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded hover:bg-yellow-200">Edit</button>
                      <button onClick={() => handleDelete(u._id)} className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200">Delete</button>
                    </td>
                  </tr>
                ))}
                {!users.length && <tr><td colSpan={6} className="text-center py-8 text-gray-400">No users found</td></tr>}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-xl font-bold mb-4">{editUser ? 'Edit User' : 'Add New User'}</h2>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Name *</label><input className="input-field" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required /></div>
                <div><label className="label">Email *</label><input type="email" className="input-field" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required /></div>
              </div>
              <div><label className="label">Password {editUser && '(leave blank to keep)'}</label><input type="password" className="input-field" value={form.password} onChange={e => setForm({...form, password: e.target.value})} {... (!editUser && { required: true })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Role *</label>
                  <select className="input-field" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                    {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div><label className="label">Department *</label>
                  <select className="input-field" value={form.department} onChange={e => setForm({...form, department: e.target.value})}>
                    {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Year</label>
                  <select className="input-field" value={form.year} onChange={e => setForm({...form, year: e.target.value})}>
                    {[1,2,3,4].map(y => <option key={y} value={y}>Year {y}</option>)}
                  </select>
                </div>
                <div><label className="label">Phone</label><input className="input-field" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Blood Group</label>
                  <select className="input-field" value={form.bloodGroup} onChange={e => setForm({...form, bloodGroup: e.target.value})}>
                    <option value="">Select</option>
                    {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bg => <option key={bg}>{bg}</option>)}
                  </select>
                </div>
                <div><label className="label">Roll No</label><input className="input-field" value={form.rollNo} onChange={e => setForm({...form, rollNo: e.target.value})} /></div>
              </div>
              <div><label className="label">Special Lab Name</label><input className="input-field" value={form.specialLabName} onChange={e => setForm({...form, specialLabName: e.target.value})} /></div>
              <div><label className="label">Special Lab Incharge</label><input className="input-field" value={form.specialLabIncharge} onChange={e => setForm({...form, specialLabIncharge: e.target.value})} /></div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1">{editUser ? 'Update' : 'Add'} User</button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default ManageUsers;
