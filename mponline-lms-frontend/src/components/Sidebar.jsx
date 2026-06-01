import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  GitPullRequest, 
  BarChart3, 
  UserCheck, 
  LogOut 
} from 'lucide-react';

export default function Sidebar() {
  const navigate = useNavigate();
  const userJson = localStorage.getItem('user');
  const user = userJson ? JSON.parse(userJson) : null;

  if (!user) return null;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const menuItems = {
    Admin: [
      { path: '/admin/dashboard', name: 'Dashboard', icon: <LayoutDashboard size={20} /> },
      { path: '/admin/users', name: 'User Management', icon: <Users size={20} /> },
      { path: '/admin/courses', name: 'Course Management', icon: <BookOpen size={20} /> },
      { path: '/admin/requests', name: 'Course Requests', icon: <GitPullRequest size={20} /> },
      { path: '/admin/progress', name: 'Progress Overview', icon: <BarChart3 size={20} /> }
    ],
    Manager: [
      { path: '/manager/dashboard', name: 'Dashboard', icon: <LayoutDashboard size={20} /> },
      { path: '/manager/assign', name: 'Assign Course', icon: <UserCheck size={20} /> },
      { path: '/manager/requests', name: 'Course Requests', icon: <GitPullRequest size={20} /> },
      { path: '/manager/progress', name: 'Progress View', icon: <BarChart3 size={20} /> }
    ],
    Employee: [
      { path: '/employee/dashboard', name: 'My Dashboard', icon: <LayoutDashboard size={20} /> },
      { path: '/employee/library', name: 'Course Library', icon: <BookOpen size={20} /> }
    ]
  };

  const activeItems = menuItems[user.role] || [];

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <span>MPOnline</span> LMS
      </div>
      <ul className="sidebar-menu">
        {activeItems.map((item) => (
          <li key={item.path} className="sidebar-item">
            <NavLink 
              to={item.path} 
              className={({ isActive }) => isActive ? "active" : ""}
            >
              {item.icon}
              <span>{item.name}</span>
            </NavLink>
          </li>
        ))}
      </ul>
      <div className="sidebar-user">
        <div className="user-info">
          <span className="user-name">{user.name}</span>
          <span className="user-role">{user.role}</span>
        </div>
        <button onClick={handleLogout} className="logout-btn">
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}
