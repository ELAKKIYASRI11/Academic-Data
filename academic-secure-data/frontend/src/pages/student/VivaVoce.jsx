import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import Layout from '../../components/Layout';

const VivaVoce = () => {
  const [vivaList, setVivaList] = useState([]);

  useEffect(() => {
    api.get('/student/dashboard').then(r => setVivaList(r.data.studentData?.vivaVoce || []));
  }, []);

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Viva Voce</h1>
        <div className="card">
          {vivaList.length > 0 ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left py-3 px-4 font-semibold text-gray-600">Subject</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600">Assigned Date</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-600">Marks</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-600">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600">Assigned By</th>
                </tr>
              </thead>
              <tbody>
                {vivaList.map((v, i) => (
                  <tr key={i} className={i%2===0?'bg-gray-50':''}>
                    <td className="py-3 px-4 font-medium">{v.subject}</td>
                    <td className="py-3 px-4">{new Date(v.date).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</td>
                    <td className="py-3 px-4 text-center">
                      <span className="font-bold text-primary-600">{v.marks || '—'}</span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${v.completed ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {v.completed ? '✅ Completed' : '⏳ Pending'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-500">
                      {v.assignedBy?.name || 'Staff'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-12">
              <span className="text-6xl">🎤</span>
              <h2 className="text-xl font-semibold text-gray-800 mt-4 mb-2">No Viva Voce Assigned</h2>
              <p className="text-gray-500 text-sm">No viva voce has been assigned to you yet.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default VivaVoce;
