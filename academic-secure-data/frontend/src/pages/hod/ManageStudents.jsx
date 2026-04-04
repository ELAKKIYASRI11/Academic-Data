import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import Layout from '../../components/Layout';
import toast, { Toaster } from 'react-hot-toast';

const ManageStudents = () => {
  const [students, setStudents] = useState([]);
  const [yearFilter, setYearFilter] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentData, setStudentData] = useState(null);
  const [newField, setNewField] = useState({ key: '', value: '' });
  const [newSubject, setNewSubject] = useState({ name: '', code: '', marks: '' });
  const [activeSem, setActiveSem] = useState(1);

  useEffect(() => { fetchStudents(); }, [yearFilter]);

  // READ (Get Students List)
  const fetchStudents = async () => {
    const res = await api.get(`/hod/students${yearFilter ? `?year=${yearFilter}` : ''}`);
    setStudents(res.data);
  };
  //READ (Get One Student's Data)

  const openStudent = async (s) => {
    setSelectedStudent(s);
    const res = await api.get(`/hod/students/${s._id}/data`);
    setStudentData(res.data);
  };

  // update 
  const saveStudentData = async (updates) => {
    try {
      const res = await api.put(`/hod/students/${selectedStudent._id}/data`, updates);
      setStudentData(res.data);
      toast.success('Saved!');
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving'); }
  };

 // CREATE (Add New Subject)
  const addExtraField = () => {
    if (!newField.key) return;
    const updated = { ...studentData, extraFields: [...(studentData.extraFields || []), { ...newField }] };
    setStudentData(updated);
    saveStudentData(updated);
    setNewField({ key: '', value: '' });
  };

  const removeExtraField = (idx) => {
    const extraFields = studentData.extraFields.filter((_, i) => i !== idx);
    const updated = { ...studentData, extraFields };
    setStudentData(updated);
    saveStudentData(updated);
  };

  const updateExtraField = (idx, field, val) => {
    const extraFields = studentData.extraFields.map((f, i) => i === idx ? { ...f, [field]: val } : f);
    setStudentData({ ...studentData, extraFields });
  };

  const addSubjectToSem = () => {
    if (!newSubject.name) return;
    const results = studentData.results.map(r =>
      r.semester === activeSem
        ? { ...r, subjects: [...r.subjects, { ...newSubject, marks: Number(newSubject.marks) }] }
        : r
    );
    let updated = { ...studentData, results };
    if (!results.find(r => r.semester === activeSem)) {
      updated.results = [...results, { semester: activeSem, subjects: [{ ...newSubject, marks: Number(newSubject.marks) }], sgpa: 0 }];
    }
    setStudentData(updated);
    saveStudentData(updated);
    setNewSubject({ name: '', code: '', marks: '' });
  };

  const updateAttendance = (val) => setStudentData({ ...studentData, attendance: Number(val) });
  const updateCGPA = (val) => setStudentData({ ...studentData, cgpa: Number(val) });

  const currentSemData = studentData?.results?.find(r => r.semester === activeSem);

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
            <div className="card overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-600">Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-600">Roll No</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-600">Year</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-600">Email</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s, i) => (
                    <tr key={s._id} className={i % 2 === 0 ? 'bg-gray-50' : ''}>
                      <td className="py-3 px-4 font-medium">{s.name}</td>
                      <td className="py-3 px-4">{s.rollNo || '—'}</td>
                      <td className="py-3 px-4">Year {s.year}</td>
                      <td className="py-3 px-4 text-gray-600">{s.email}</td>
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

            {studentData && (
              <div className="space-y-6">
                {/* Basic Info */}
                <div className="card">
                  <h2 className="font-semibold text-gray-700 mb-4">Academic Info</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label">Attendance (%)</label>
                      <input type="number" className="input-field" value={studentData.attendance} min={0} max={100}
                        onChange={e => updateAttendance(e.target.value)}
                        onBlur={() => saveStudentData(studentData)} />
                    </div>
                    <div>
                      <label className="label">CGPA</label>
                      <input type="number" className="input-field" value={studentData.cgpa} min={0} max={10} step={0.01}
                        onChange={e => updateCGPA(e.target.value)}
                        onBlur={() => saveStudentData(studentData)} />
                    </div>
                  </div>
                </div>

                {/* Results by Semester */}
                <div className="card">
                  <h2 className="font-semibold text-gray-700 mb-4">Academic Results</h2>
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
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-2 px-3 font-semibold text-gray-600">Subject</th>
                          <th className="text-left py-2 px-3 font-semibold text-gray-600">Code</th>
                          <th className="text-center py-2 px-3 font-semibold text-gray-600">Marks</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentSemData.subjects.map((sub, i) => (
                          <tr key={i} className={i%2===0?'bg-gray-50':''}>
                            <td className="py-2 px-3">{sub.name}</td>
                            <td className="py-2 px-3">{sub.code}</td>
                            <td className="py-2 px-3 text-center">{sub.marks}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                  <div className="flex gap-2 items-end">
                    <div><label className="label text-xs">Subject Name</label><input className="input-field text-sm" value={newSubject.name} onChange={e => setNewSubject({...newSubject, name: e.target.value})} placeholder="e.g. Mathematics" /></div>
                    <div><label className="label text-xs">Code</label><input className="input-field text-sm w-24" value={newSubject.code} onChange={e => setNewSubject({...newSubject, code: e.target.value})} placeholder="MA101" /></div>
                    <div><label className="label text-xs">Marks</label><input type="number" className="input-field text-sm w-20" value={newSubject.marks} onChange={e => setNewSubject({...newSubject, marks: e.target.value})} placeholder="85" /></div>
                    <button onClick={addSubjectToSem} className="btn-primary text-sm">+ Add</button>
                  </div>
                </div>

                {/* Extra Fields */}
                <div className="card">
                  <h2 className="font-semibold text-gray-700 mb-4">Custom Fields</h2>
                  {studentData.extraFields?.map((f, i) => (
                    <div key={i} className="flex gap-2 mb-2 items-center">
                      <input className="input-field text-sm w-40" value={f.key} onChange={e => updateExtraField(i, 'key', e.target.value)} placeholder="Field name" />
                      <input className="input-field text-sm flex-1" value={f.value} onChange={e => updateExtraField(i, 'value', e.target.value)} placeholder="Value" />
                      <button onClick={() => removeExtraField(i)} className="text-red-500 hover:text-red-700 text-lg">✕</button>
                    </div>
                  ))}
                  <div className="flex gap-2 mt-2 items-end">
                    <div><label className="label text-xs">Field Name</label><input className="input-field text-sm w-36" value={newField.key} onChange={e => setNewField({...newField, key: e.target.value})} placeholder="New field" /></div>
                    <div className="flex-1"><label className="label text-xs">Value</label><input className="input-field text-sm" value={newField.value} onChange={e => setNewField({...newField, value: e.target.value})} placeholder="Value" /></div>
                    <button onClick={addExtraField} className="btn-primary text-sm">+ Add Field</button>
                  </div>
                  <button onClick={() => saveStudentData(studentData)} className="btn-primary text-sm mt-3">Save All Fields</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
};

export default ManageStudents;
