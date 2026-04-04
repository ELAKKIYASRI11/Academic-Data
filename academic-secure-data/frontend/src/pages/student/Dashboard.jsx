import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import Layout from '../../components/Layout';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const ProfileBox = ({ user, studentData }) => (
  <div className="card">
    <h2 className="text-lg font-semibold text-gray-800 mb-4">My Profile</h2>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {[
        ['Name', user?.name], ['Roll No', user?.rollNo || '—'], ['Department', user?.department],
        ['Year', `Year ${user?.year}`], ['Phone', user?.phone || '—'], ['Blood Group', user?.bloodGroup || '—'],
        ['Special Lab', user?.specialLabName || '—'], ['Lab Incharge', user?.specialLabIncharge || '—'],
      ].map(([label, value]) => (
        <div key={label} className="bg-gray-50 rounded-lg p-3">
          <p className="text-xs text-gray-500 mb-0.5">{label}</p>
          <p className="font-semibold text-gray-800 text-sm">{value}</p>
        </div>
      ))}
    </div>
  </div>
);

const StudentDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/student/dashboard').then(r => { setData(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <Layout><div className="flex items-center justify-center h-64"><div className="animate-spin h-10 w-10 border-4 border-primary-600 border-t-transparent rounded-full" /></div></Layout>;

  const { user, studentData } = data || {};

  const sgpaChartData = studentData?.results?.map(r => ({
    name: `Sem ${r.semester}`,
    SGPA: Number(r.sgpa?.toFixed(2) || 0),
  })) || [];

  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Student Dashboard</h1>
          <p className="text-gray-500 text-sm">Welcome back, {user?.name}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="card flex items-center gap-3">
            <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center text-2xl">📊</div>
            <div><p className="text-xs text-gray-500">CGPA</p><p className="text-2xl font-bold text-primary-600">{studentData?.cgpa?.toFixed(2) || '—'}</p></div>
          </div>
          <div className="card flex items-center gap-3">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-2xl">✅</div>
            <div><p className="text-xs text-gray-500">Attendance</p><p className="text-2xl font-bold text-green-600">{studentData?.attendance || 0}%</p></div>
          </div>
          <div className="card flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-2xl">📚</div>
            <div><p className="text-xs text-gray-500">Semesters</p><p className="text-2xl font-bold text-purple-600">{studentData?.results?.length || 0}</p></div>
          </div>
        </div>

        {/* Profile */}
        {user && studentData && <ProfileBox user={user} studentData={studentData} />}

        {/* SGPA Chart */}
        {sgpaChartData.length > 0 && (
          <div className="card mt-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">SGPA Per Semester</h2>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={sgpaChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 10]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="SGPA" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Custom Fields */}
        {studentData?.extraFields?.length > 0 && (
          <div className="card mt-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Additional Information</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {studentData.extraFields.map((f, i) => (
                <div key={i} className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">{f.key}</p>
                  <p className="font-semibold text-gray-800 text-sm">{f.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default StudentDashboard;
