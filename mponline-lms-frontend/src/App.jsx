import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';

// Components
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import UserManagement from './pages/UserManagement';
import CourseManagement from './pages/CourseManagement';
import CourseRequests from './pages/CourseRequests';
import ProgressOverview from './pages/ProgressOverview';

import ManagerDashboard from './pages/ManagerDashboard';
import AssignCourse from './pages/AssignCourse';

import EmployeeDashboard from './pages/EmployeeDashboard';
import CourseLibrary from './pages/CourseLibrary';
import CoursePlayer from './pages/CoursePlayer';

import Unauthorized from './pages/Unauthorized';
import NotFound from './pages/NotFound';

// Layout component wrapping pages that require a Sidebar
function DashboardLayout() {
  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Outlet />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        
        {/* Redirect empty path to login */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Admin Dashboard Protected Routes */}
        <Route element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<UserManagement />} />
          <Route path="/admin/courses" element={<CourseManagement />} />
          <Route path="/admin/requests" element={<CourseRequests />} />
          <Route path="/admin/progress" element={<ProgressOverview />} />
        </Route>

        {/* Manager Dashboard Protected Routes */}
        <Route element={
          <ProtectedRoute allowedRoles={['Manager']}>
            <DashboardLayout />
          </ProtectedRoute>
        }>
          <Route path="/manager/dashboard" element={<ManagerDashboard />} />
          <Route path="/manager/assign" element={<AssignCourse />} />
          <Route path="/manager/requests" element={<CourseRequests />} />
          <Route path="/manager/progress" element={<ProgressOverview />} />
        </Route>

        {/* Employee Dashboard Protected Routes */}
        <Route element={
          <ProtectedRoute allowedRoles={['Employee']}>
            <DashboardLayout />
          </ProtectedRoute>
        }>
          <Route path="/employee/dashboard" element={<EmployeeDashboard />} />
          <Route path="/employee/library" element={<CourseLibrary />} />
          <Route path="/employee/player/:courseId" element={<CoursePlayer />} />
        </Route>

        {/* Public Error pages */}
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
