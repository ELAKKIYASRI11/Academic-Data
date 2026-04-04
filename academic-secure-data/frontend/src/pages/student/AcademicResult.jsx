import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import Layout from '../../components/Layout';

const AcademicResult = () => {
  const [data, setData] = useState(null);
  const [activeSem, setActiveSem] = useState(1);

  useEffect(() => {
    api.get('/student/dashboard').then(r => setData(r.data.studentData));
  }, []);

  const semData = data?.results?.find(r => r.semester === activeSem);

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Academic Results</h1>
        <div className="card">
          <div className="flex gap-2 flex-wrap mb-6">
            {[1,2,3,4,5,6,7,8].map(s => (
              <button key={s} onClick={() => setActiveSem(s)}
                className={`px-3 py-1.5 rounded text-sm font-medium ${activeSem === s ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'} ${data?.results?.find(r=>r.semester===s) ? '' : 'opacity-50'}`}>
                Sem {s}
              </button>
            ))}
          </div>

          {semData ? (
            <>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-700">Semester {activeSem}</h2>
                <div className="bg-primary-50 text-primary-700 px-3 py-1 rounded-lg text-sm font-semibold">
                  SGPA: {semData.sgpa?.toFixed(2) || '—'}
                </div>
              </div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="text-left py-3 px-4 font-semibold text-gray-600">Subject Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-600">Code</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-600">Marks</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-600">Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {semData.subjects.map((sub, i) => {
                    const grade = sub.marks >= 90 ? 'O' : sub.marks >= 80 ? 'A+' : sub.marks >= 70 ? 'A' : sub.marks >= 60 ? 'B+' : sub.marks >= 50 ? 'B' : 'F';
                    const gradeColor = sub.marks >= 70 ? 'text-green-600' : sub.marks >= 50 ? 'text-yellow-600' : 'text-red-600';
                    return (
                      <tr key={i} className={i%2===0?'bg-gray-50':''}>
                        <td className="py-3 px-4">{sub.name}</td>
                        <td className="py-3 px-4 font-mono text-xs">{sub.code}</td>
                        <td className="py-3 px-4 text-center font-semibold">{sub.marks}</td>
                        <td className={`py-3 px-4 text-center font-bold ${gradeColor}`}>{grade}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {semData.extraFields?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <h3 className="text-sm font-semibold text-gray-600 mb-2">Additional Fields</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {semData.extraFields.map((f, i) => (
                      <div key={i} className="text-sm"><span className="text-gray-500">{f.key}:</span> <span className="font-medium">{f.value}</span></div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12 text-gray-400">
              <p className="text-4xl mb-2">📭</p>
              <p>No results available for Semester {activeSem}</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default AcademicResult;
