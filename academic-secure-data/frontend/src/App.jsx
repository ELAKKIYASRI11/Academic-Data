import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import { Toaster } from 'react-hot-toast';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/admin/Dashboard';
import ManageUsers from './pages/admin/ManageUsers';
import HODDashboard from './pages/hod/Dashboard';
import ManageStaff from './pages/hod/ManageStaff';
import HODManageStudents from './pages/hod/ManageStudents';
import HODDeadlines from './pages/hod/Deadlines';
import StaffDashboard from './pages/staff/Dashboard';
import StaffManageStudents from './pages/staff/ManageStudents';
import StudentDashboard from './pages/student/Dashboard';
import AcademicResult from './pages/student/AcademicResult';
import HallTicket from './pages/student/HallTicket';
import VivaVoce from './pages/student/VivaVoce';
import StudentProfile from './pages/student/Profile';

const HomeRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={`/${user.role}/dashboard`} replace />;
};

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin */}
          <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><ManageUsers /></ProtectedRoute>} />

          {/* HOD */}
          <Route path="/hod/dashboard" element={<ProtectedRoute roles={['hod']}><HODDashboard /></ProtectedRoute>} />
          <Route path="/hod/staff" element={<ProtectedRoute roles={['hod']}><ManageStaff /></ProtectedRoute>} />
          <Route path="/hod/students" element={<ProtectedRoute roles={['hod']}><HODManageStudents /></ProtectedRoute>} />
          <Route path="/hod/deadlines" element={<ProtectedRoute roles={['hod']}><HODDeadlines /></ProtectedRoute>} />

          {/* Staff */}
          <Route path="/staff/dashboard" element={<ProtectedRoute roles={['staff']}><StaffDashboard /></ProtectedRoute>} />
          <Route path="/staff/students" element={<ProtectedRoute roles={['staff']}><StaffManageStudents /></ProtectedRoute>} />

          {/* Student */}
          <Route path="/student/dashboard" element={<ProtectedRoute roles={['student']}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/student/results" element={<ProtectedRoute roles={['student']}><AcademicResult /></ProtectedRoute>} />
          <Route path="/student/hallticket" element={<ProtectedRoute roles={['student']}><HallTicket /></ProtectedRoute>} />
          <Route path="/student/viva" element={<ProtectedRoute roles={['student']}><VivaVoce /></ProtectedRoute>} />
          <Route path="/student/profile" element={<ProtectedRoute roles={['student']}><StudentProfile /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
