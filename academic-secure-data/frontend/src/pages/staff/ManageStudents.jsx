import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import Layout from '../../components/Layout';
import toast, { Toaster } from 'react-hot-toast';

const StaffManageStudents = () => {
  const [students, setStudents] = useState([]);
  const [yearFilter, setYearFilter] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentData, setStudentData] = useState(null);
  const [activeSem, setActiveSem] = useState(1);
  const [newSubject, setNewSubject] = useState({ name: '', code: '', marks: '' });
  const [newField, setNewField] = useState({ key: '', value: '' });
  const [viva, setViva] = useState({ date: '', subject: '', marks: '', completed: false });
  const [pdfFile, setPdfFile] = useState(null);
  const [activeTab, setActiveTab] = useState('results');
  const [deadlinePassed, setDeadlinePassed] = useState(false);

  useEffect(() => {
    fetchStudents();
    api.get('/staff/deadline').then(r => {
      if (r.data?.deadline && new Date() > new Date(r.data.deadline)) setDeadlinePassed(true);
    }).catch(() => {});
  }, [yearFilter]);

  const fetchStudents = async () => {
    const res = await api.get(`/staff/students${yearFilter ? `?year=${yearFilter}` : ''}`);
    setStudents(res.data);
  };

  const openStudent = async (s) => {
    setSelectedStudent(s);
    const res = await api.get(`/staff/students/${s._id}/data`);
    setStudentData(res.data);
  };

  const saveData = async (data) => {
    try {
      const res = await api.put(`/staff/students/${selectedStudent._id}/data`, data);
      setStudentData(res.data);
      toast.success('Saved!');
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const addSubject = () => {
    if (!newSubject.name) return;
    let results = [...(studentData.results || [])];
    const semIdx = results.findIndex(r => r.semester === activeSem);
    if (semIdx >= 0) {
      results[semIdx] = { ...results[semIdx], subjects: [...results[semIdx].subjects, { ...newSubject, marks: Number(newSubject.marks) }] };
    } else {
      results.push({ semester: activeSem, subjects: [{ ...newSubject, marks: Number(newSubject.marks) }], sgpa: 0 });
    }
    const updated = { ...studentData, results };
    setStudentData(updated);
    saveData(updated);
    setNewSubject({ name: '', code: '', marks: '' });
  };

  const addField = () => {
    if (!newField.key) return;
    const extraFields = [...(studentData.extraFields || []), { ...newField }];
    const updated = { ...studentData, extraFields };
    setStudentData(updated);
    saveData(updated);
    setNewField({ key: '', value: '' });
  };

  const removeField = (idx) => {
    const extraFields = studentData.extraFields.filter((_, i) => i !== idx);
    const updated = { ...studentData, extraFields };
    setStudentData(updated);
    saveData(updated);
  };

  const addViva = async () => {
    try {
      await api.post(`/staff/students/${selectedStudent._id}/viva`, viva);
      toast.success('Viva added!');
      openStudent(selectedStudent);
      setViva({ date: '', subject: '', marks: '', completed: false });
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const uploadHallTicket = async () => {
    if (!pdfFile) return toast.error('Select a PDF file');
    const fd = new FormData();
    fd.append('pdf', pdfFile);
    try {
      await api.post(`/staff/students/${selectedStudent._id}/hallticket`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Hall ticket uploaded!');
      setPdfFile(null);
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const currentSemData = studentData?.results?.find(r => r.semester === activeSem);

  const ReadOnlyBanner = () => deadlinePassed ? (
    <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4 text-red-700 text-sm flex items-center gap-2">
      🔒 Edit deadline has passed. Contact your HOD.
    </div>
  ) : null;

  return (
    <Layout>
      <Toaster />
      <div className="max-w-6xl mx-auto">
        {!selectedStudent ? (
          <>
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold text-gray-800">Manage Students</h1>
              <select className="input-field w-32" value={yearFilter} onChange={e => setYearFilter(e.target.value)}>
                <option value="">All Years</option>
                {[1,2,3,4].map(y => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </div>
            {deadlinePassed && <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4 text-red-700 text-sm">🔒 Your edit deadline has passed. You can view but not edit student data.</div>}
            <div className="card overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-600">Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-600">Roll No</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-600">Year</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-600">Attendance</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s, i) => (
                    <tr key={s._id} className={i % 2 === 0 ? 'bg-gray-50' : ''}>
                      <td className="py-3 px-4 font-medium">{s.name}</td>
                      <td className="py-3 px-4">{s.rollNo || '—'}</td>
                      <td className="py-3 px-4">Year {s.year}</td>
                      <td className="py-3 px-4">—</td>
                      <td className="py-3 px-4 text-center">
                        <button onClick={() => openStudent(s)} className="text-xs bg-primary-100 text-primary-700 px-3 py-1 rounded hover:bg-primary-200">View & Edit</button>
                      </td>
                    </tr>
                  ))}
                  {!students.length && <tr><td colSpan={5} className="text-center py-8 text-gray-400">No students found</td></tr>}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-4 mb-6">
              <button onClick={() => setSelectedStudent(null)} className="btn-secondary text-sm">← Back</button>
              <h1 className="text-xl font-bold text-gray-800">{selectedStudent.name} — {selectedStudent.rollNo}</h1>
            </div>

            <ReadOnlyBanner />

            {/* Tabs */}
            <div className="flex gap-2 mb-6">
              {['results', 'fields', 'viva', 'hallticket'].map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium capitalize ${activeTab === tab ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
                  {tab === 'hallticket' ? 'Hall Ticket' : tab === 'fields' ? 'Custom Fields' : tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {/* Results Tab */}
            {activeTab === 'results' && studentData && (
              <div className="card">
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="label">Attendance (%)</label>
                    <input type="number" className="input-field" value={studentData.attendance} min={0} max={100}
                      disabled={deadlinePassed}
                      onChange={e => setStudentData({ ...studentData, attendance: Number(e.target.value) })}
                      onBlur={() => !deadlinePassed && saveData(studentData)} />
                  </div>
                  <div>
                    <label className="label">CGPA</label>
                    <input type="number" className="input-field" value={studentData.cgpa} min={0} max={10} step={0.01}
                      disabled={deadlinePassed}
                      onChange={e => setStudentData({ ...studentData, cgpa: Number(e.target.value) })}
                      onBlur={() => !deadlinePassed && saveData(studentData)} />
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap mb-4">
                  {[1,2,3,4,5,6,7,8].map(s => (
                    <button key={s} onClick={() => setActiveSem(s)}
                      className={`px-3 py-1 rounded text-sm font-medium ${activeSem === s ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                      Sem {s}
                    </button>
                  ))}
                </div>
                {currentSemData?.subjects?.length > 0 && (
                  <table className="w-full text-sm mb-4">
                    <thead><tr className="border-b"><th className="text-left py-2 px-3 font-semibold text-gray-600">Subject</th><th className="text-left py-2 px-3">Code</th><th className="text-center py-2 px-3">Marks</th></tr></thead>
                    <tbody>{currentSemData.subjects.map((sub, i) => (
                      <tr key={i} className={i%2===0?'bg-gray-50':''}><td className="py-2 px-3">{sub.name}</td><td className="py-2 px-3">{sub.code}</td><td className="py-2 px-3 text-center">{sub.marks}</td></tr>
                    ))}</tbody>
                  </table>
                )}
                {!deadlinePassed && (
                  <div className="flex gap-2 items-end flex-wrap">
                    <div><label className="label text-xs">Subject Name</label><input className="input-field text-sm" value={newSubject.name} onChange={e => setNewSubject({...newSubject, name: e.target.value})} /></div>
                    <div><label className="label text-xs">Code</label><input className="input-field text-sm w-24" value={newSubject.code} onChange={e => setNewSubject({...newSubject, code: e.target.value})} /></div>
                    <div><label className="label text-xs">Marks</label><input type="number" className="input-field text-sm w-20" value={newSubject.marks} onChange={e => setNewSubject({...newSubject, marks: e.target.value})} /></div>
                    <button onClick={addSubject} className="btn-primary text-sm">+ Add Subject</button>
                  </div>
                )}
              </div>
            )}

            {/* Custom Fields Tab */}
            {activeTab === 'fields' && studentData && (
              <div className="card">
                <h2 className="font-semibold text-gray-700 mb-4">Custom Fields</h2>
                {studentData.extraFields?.map((f, i) => (
                  <div key={i} className="flex gap-2 mb-2 items-center">
                    <input className="input-field text-sm w-40" value={f.key} readOnly />
                    <input className="input-field text-sm flex-1" value={f.value} readOnly />
                    {!deadlinePassed && <button onClick={() => removeField(i)} className="text-red-500 text-lg">✕</button>}
                  </div>
                ))}
                {!deadlinePassed && (
                  <div className="flex gap-2 mt-3 items-end">
                    <div><label className="label text-xs">Field Name</label><input className="input-field text-sm w-36" value={newField.key} onChange={e => setNewField({...newField, key: e.target.value})} /></div>
                    <div className="flex-1"><label className="label text-xs">Value</label><input className="input-field text-sm" value={newField.value} onChange={e => setNewField({...newField, value: e.target.value})} /></div>
                    <button onClick={addField} className="btn-primary text-sm">+ Add</button>
                  </div>
                )}
              </div>
            )}

            {/* Viva Tab */}
            {activeTab === 'viva' && (
              <div className="card">
                <h2 className="font-semibold text-gray-700 mb-4">Viva Voce</h2>
                {studentData?.vivaVoce?.length > 0 && (
                  <table className="w-full text-sm mb-4">
                    <thead><tr className="border-b"><th className="text-left py-2 px-3">Subject</th><th className="text-left py-2 px-3">Date</th><th className="text-center py-2 px-3">Marks</th><th className="text-center py-2 px-3">Status</th></tr></thead>
                    <tbody>{studentData.vivaVoce.map((v, i) => (
                      <tr key={i} className={i%2===0?'bg-gray-50':''}><td className="py-2 px-3">{v.subject}</td><td className="py-2 px-3">{new Date(v.date).toLocaleDateString()}</td><td className="py-2 px-3 text-center">{v.marks}</td><td className="py-2 px-3 text-center"><span className={`text-xs px-2 py-0.5 rounded ${v.completed?'bg-green-100 text-green-700':'bg-yellow-100 text-yellow-700'}`}>{v.completed?'Completed':'Pending'}</span></td></tr>
                    ))}</tbody>
                  </table>
                )}
                {!deadlinePassed && (
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="label text-xs">Subject</label><input className="input-field text-sm" value={viva.subject} onChange={e => setViva({...viva, subject: e.target.value})} /></div>
                    <div><label className="label text-xs">Date</label><input type="date" className="input-field text-sm" value={viva.date} onChange={e => setViva({...viva, date: e.target.value})} /></div>
                    <div><label className="label text-xs">Marks</label><input type="number" className="input-field text-sm" value={viva.marks} onChange={e => setViva({...viva, marks: e.target.value})} /></div>
                    <div className="flex items-center gap-2 mt-5"><input type="checkbox" id="completed" checked={viva.completed} onChange={e => setViva({...viva, completed: e.target.checked})} /><label htmlFor="completed" className="text-sm">Completed</label></div>
                    <button onClick={addViva} className="btn-primary text-sm col-span-2">Add Viva</button>
                  </div>
                )}
              </div>
            )}

            {/* Hall Ticket Tab */}
            {activeTab === 'hallticket' && (
              <div className="card">
                <h2 className="font-semibold text-gray-700 mb-4">Hall Ticket</h2>
                {studentData?.hallTicketPdf ? (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4 flex items-center gap-3">
                    <span className="text-2xl">📄</span>
                    <div>
                      <p className="font-medium text-green-700">Hall Ticket Uploaded</p>
                      <a href={`/uploads/${studentData.hallTicketPdf}`} target="_blank" rel="noreferrer" className="text-sm text-primary-600 hover:underline">View PDF</a>
                    </div>
                  </div>
                ) : <p className="text-gray-400 text-sm mb-4">No hall ticket uploaded yet.</p>}
                {!deadlinePassed && (
                  <div>
                    <label className="label">Upload Hall Ticket PDF</label>
                    <input type="file" accept="application/pdf" className="input-field mb-3" onChange={e => setPdfFile(e.target.files[0])} />
                    <button onClick={uploadHallTicket} className="btn-primary text-sm">Upload PDF</button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
};

export default StaffManageStudents;
