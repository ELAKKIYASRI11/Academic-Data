import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import Layout from '../../components/Layout';

const StudentProfile = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    api.get('/auth/me').then(r => setUser(r.data));
  }, []);

  const fields = [
    ['Full Name', user?.name], ['Roll Number', user?.rollNo || '—'],
    ['Email', user?.email], ['Department', user?.department],
    ['Year', `Year ${user?.year}`], ['Phone', user?.phone || '—'],
    ['Blood Group', user?.bloodGroup || '—'], ['Special Lab', user?.specialLabName || '—'],
    ['Lab Incharge', user?.specialLabIncharge || '—'],
  ];

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">My Profile</h1>
        <div className="card">
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">{user?.name}</h2>
              <p className="text-gray-500 text-sm">{user?.email}</p>
              <span className="inline-block mt-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">Student</span>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {fields.map(([label, value]) => (
              <div key={label} className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-0.5">{label}</p>
                <p className="font-semibold text-gray-800">{value}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-4 text-center">Profile can only be updated by your Staff or HOD</p>
        </div>
      </div>
    </Layout>
  );
};

export default StudentProfile;
