import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import Layout from '../../components/Layout';

const HallTicket = () => {
  const [studentData, setStudentData] = useState(null);

  useEffect(() => {
    api.get('/student/dashboard').then(r => setStudentData(r.data.studentData));
  }, []);

  const handleDownload = () => {
    window.open('/api/student/hallticket/download', '_blank');
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Hall Ticket</h1>
        <div className="card">
          {studentData?.hallTicketPdf ? (
            <div className="text-center py-8">
              <div className="w-20 h-20 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-5xl">🎫</span>
              </div>
              <h2 className="text-xl font-semibold text-gray-800 mb-2">Hall Ticket Available</h2>
              <p className="text-gray-500 text-sm mb-6">Your hall ticket has been uploaded by your staff.</p>
              <button onClick={handleDownload} className="btn-primary inline-flex items-center gap-2">
                ⬇️ Download Hall Ticket PDF
              </button>
              <div className="mt-4">
                <a href={`/uploads/${studentData.hallTicketPdf}`} target="_blank" rel="noreferrer" className="text-primary-600 text-sm hover:underline">
                  Preview in browser
                </a>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <span className="text-6xl">📭</span>
              <h2 className="text-xl font-semibold text-gray-800 mt-4 mb-2">No Hall Ticket Yet</h2>
              <p className="text-gray-500 text-sm">Your hall ticket has not been uploaded yet. Please check back later or contact your staff.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default HallTicket;
