import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast, { Toaster } from 'react-hot-toast';

const DEPTS = ['ECE', 'CSE', 'MECH', 'EEE', 'CIVIL', 'IT', 'AIDS', 'AIML'];
const ROLES = [
  { value: 'student', label: 'Student', icon: '🎓', color: 'bg-green-50 border-green-400 text-green-700' },
  { value: 'staff', label: 'Staff', icon: '👨‍🏫', color: 'bg-blue-50 border-blue-400 text-blue-700' },
  { value: 'hod', label: 'HOD', icon: '👨‍💼', color: 'bg-purple-50 border-purple-400 text-purple-700' },
  { value: 'admin', label: 'Admin', icon: '🛡️', color: 'bg-red-50 border-red-400 text-red-700' },
];

const Register = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', department: '', year: 1, phone: '', bloodGroup: '', rollNo: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/register', { ...form, role: selectedRole });
      login(res.data);
      toast.success('Registration successful!');
      navigate(`/${selectedRole}/dashboard`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-purple-900 flex items-center justify-center p-4">
      <Toaster />
      <div className="w-full max-w-lg">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full shadow-lg mb-3">
            <span className="text-3xl">🎓</span>
          </div>
          <h1 className="text-2xl font-bold text-white">Create Account</h1>
          <p className="text-primary-200 text-sm mt-1">Academic Secure Data System</p>
        </div>

        <div className="card">
          {/* Step 1: Role Selection */}
          {step === 1 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-4 text-center">Select your role</h2>
              <div className="grid grid-cols-2 gap-3">
                {ROLES.map((role) => (
                  <button
                    key={role.value}
                    type="button"
                    onClick={() => { setSelectedRole(role.value); setStep(2); }}
                    className={`border-2 rounded-xl p-4 flex flex-col items-center gap-2 hover:shadow-md transition-all ${role.color}`}
                  >
                    <span className="text-3xl">{role.icon}</span>
                    <span className="font-semibold text-sm">{role.label}</span>
                  </button>
                ))}
              </div>
              <p className="text-center mt-4 text-sm text-gray-600">
                Already have an account?{' '}
                <Link to="/login" className="text-primary-600 font-semibold hover:underline">Login here</Link>
              </p>
            </div>
          )}

          {/* Step 2: Details */}
          {step === 2 && (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="flex items-center gap-2 mb-4">
                <button type="button" onClick={() => setStep(1)} className="text-gray-400 hover:text-gray-600 text-sm">← Back</button>
                <span className="text-sm font-medium text-gray-700 capitalize">Registering as: <strong>{selectedRole}</strong></span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Full Name *</label>
                  <input type="text" className="input-field" placeholder="Your name"
                    value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div>
                  <label className="label">Email *</label>
                  <input type="email" className="input-field" placeholder="you@asd.edu"
                    value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                </div>
              </div>

              <div>
                <label className="label">Password *</label>
                <input type="password" className="input-field" placeholder="Min. 6 characters"
                  value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required minLength={6} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Department *</label>
                  <select className="input-field" value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} required>
                    <option value="">Select Dept</option>
                    {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                {selectedRole === 'student' && (
                  <div>
                    <label className="label">Year</label>
                    <select className="input-field" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })}>
                      {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
                    </select>
                  </div>
                )}
              </div>

              {selectedRole === 'student' && (
                <div>
                  <label className="label">Roll Number</label>
                  <input type="text" className="input-field" placeholder="e.g. ECE001"
                    value={form.rollNo} onChange={e => setForm({ ...form, rollNo: e.target.value })} />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Phone</label>
                  <input type="tel" className="input-field" placeholder="10 digit number"
                    value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div>
                  <label className="label">Blood Group</label>
                  <select className="input-field" value={form.bloodGroup} onChange={e => setForm({ ...form, bloodGroup: e.target.value })}>
                    <option value="">Select</option>
                    {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                  </select>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-2">
                {loading ? <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" /> : '✅ Create Account'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Register;
