import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const roleColors = {
  admin: 'bg-red-600',
  hod: 'bg-purple-600',
  staff: 'bg-blue-600',
  student: 'bg-green-600',
};

const navItems = {
  admin: [
    { label: 'Dashboard', path: '/admin/dashboard', icon: '📊' },
    { label: 'Manage Users', path: '/admin/users', icon: '👥' },
  ],
  hod: [
    { label: 'Dashboard', path: '/hod/dashboard', icon: '📊' },
    { label: 'Manage Staff', path: '/hod/staff', icon: '👨‍🏫' },
    { label: 'Manage Students', path: '/hod/students', icon: '🎓' },
    { label: 'Set Deadlines', path: '/hod/deadlines', icon: '⏰' },
  ],
  staff: [
    { label: 'Dashboard', path: '/staff/dashboard', icon: '📊' },
    { label: 'Manage Students', path: '/staff/students', icon: '🎓' },
  ],
  student: [
    { label: 'Dashboard', path: '/student/dashboard', icon: '📊' },
    { label: 'Academic Result', path: '/student/results', icon: '📝' },
    { label: 'Hall Ticket', path: '/student/hallticket', icon: '🎫' },
    { label: 'Viva Voce', path: '/student/viva', icon: '🎤' },
    { label: 'Profile', path: '/student/profile', icon: '👤' },
  ],
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const items = navItems[user?.role] || [];
  const headerColor = roleColors[user?.role] || 'bg-primary-700';

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className={`flex flex-col h-screen ${collapsed ? 'w-16' : 'w-64'} transition-all duration-300 bg-gray-900 text-white shadow-xl`}>
      {/* Header */}
      <div className={`${headerColor} p-4 flex items-center justify-between`}>
        {!collapsed && (
          <div>
            <h1 className="text-sm font-bold leading-tight">Academic</h1>
            <h1 className="text-sm font-bold leading-tight">Secure Data</h1>
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)} className="p-1 rounded hover:bg-black/20">
          {collapsed ? '→' : '←'}
        </button>
      </div>

      {/* User info */}
      {!collapsed && (
        <div className="p-4 border-b border-gray-700">
          <p className="font-semibold text-sm truncate">{user?.name}</p>
          <p className="text-xs text-gray-400 mt-0.5 capitalize">{user?.role} • {user?.department}</p>
        </div>
      )}

      {/* Nav items */}
      <nav className="flex-1 py-4 overflow-y-auto">
        {items.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center px-4 py-3 text-sm transition-colors duration-150 ${
              location.pathname === item.path
                ? 'bg-primary-600 text-white'
                : 'text-gray-300 hover:bg-gray-700 hover:text-white'
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            {!collapsed && <span className="ml-3">{item.label}</span>}
          </Link>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-gray-700">
        <button
          onClick={handleLogout}
          className="flex items-center w-full text-sm text-gray-300 hover:text-red-400 transition-colors"
        >
          <span className="text-lg">🚪</span>
          {!collapsed && <span className="ml-3">Logout</span>}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
