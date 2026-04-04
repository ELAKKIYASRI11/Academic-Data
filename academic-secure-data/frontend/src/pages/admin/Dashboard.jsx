import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import Layout from '../../components/Layout';

const StatCard = ({ title, value, icon, color }) => (
  <div className={`card flex items-center gap-4`}>
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${color}`}>{icon}</div>
    <div>
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
    </div>
  </div>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/admin/dashboard').then(r => setStats(r.data)).catch(console.error);
  }, []);

  const depts = ['ECE', 'CSE', 'MECH', 'EEE', 'CIVIL', 'IT', 'AIDS', 'AIML'];

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Full system overview and management</p>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <StatCard title="Total Students" value={stats.totalStudents} icon="🎓" color="bg-green-100" />
            <StatCard title="Total Staff" value={stats.totalStaff} icon="👨‍🏫" color="bg-blue-100" />
            <StatCard title="Total HODs" value={stats.totalHODs} icon="👨‍💼" color="bg-purple-100" />
          </div>
        )}

        {/* Filter & Navigate */}
        <div className="card mb-6">
          <h2 className="font-semibold text-gray-700 mb-4">Browse by Year & Department</h2>
          <div className="flex flex-wrap gap-3 items-end">
            <div>
              <label className="label">Year</label>
              <select className="input-field w-32" value={selectedYear} onChange={e => setSelectedYear(e.target.value)}>
                <option value="">All Years</option>
                {[1,2,3,4].map(y => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Department</label>
              <select className="input-field w-36" value={selectedDept} onChange={e => setSelectedDept(e.target.value)}>
                <option value="">All Depts</option>
                {depts.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <button
              className="btn-primary"
              onClick={() => navigate(`/admin/users?year=${selectedYear}&department=${selectedDept}`)}
            >
              View Users
            </button>
          </div>
        </div>

        {/* Dept Stats Table */}
        {stats && (
          <div className="card">
            <h2 className="font-semibold text-gray-700 mb-4">Department-wise Statistics</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-600">Department</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-600">Students</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-600">Staff</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.deptStats.map((d, i) => (
                    <tr key={d.department} className={i % 2 === 0 ? 'bg-gray-50' : ''}>
                      <td className="py-3 px-4 font-medium">{d.department}</td>
                      <td className="py-3 px-4 text-center">{d.students}</td>
                      <td className="py-3 px-4 text-center">{d.staff}</td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => navigate(`/admin/users?department=${d.department}&role=student`)}
                          className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded mr-1 hover:bg-primary-200"
                        >Students</button>
                        <button
                          onClick={() => navigate(`/admin/users?department=${d.department}&role=staff`)}
                          className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200"
                        >Staff</button>
                        <button
                          onClick={() => navigate(`/admin/users?department=${d.department}&role=hod`)}
                          className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded ml-1 hover:bg-purple-200"
                        >HOD</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AdminDashboard;
