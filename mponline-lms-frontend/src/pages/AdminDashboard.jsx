import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { Users, BookOpen, GitPullRequest, BookmarkCheck, Shield } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    employees: 0,
    managers: 0,
    courses: 0,
    pendingRequests: 0,
    enrollments: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };

        const [usersRes, coursesRes, requestsRes, enrollmentsRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/users`, { headers }),
          axios.get(`${API_BASE_URL}/courses`, { headers }),
          axios.get(`${API_BASE_URL}/requests`, { headers }),
          axios.get(`${API_BASE_URL}/enrollments`, { headers })
        ]);

        const employees = usersRes.data.filter(u => u.role === 'Employee').length;
        const managers = usersRes.data.filter(u => u.role === 'Manager').length;
        const courses = coursesRes.data.length;
        const pendingRequests = requestsRes.data.length;
        const enrollments = enrollmentsRes.data.length;

        setStats({
          employees,
          managers,
          courses,
          pendingRequests,
          enrollments
        });
      } catch (err) {
        console.error(err);
        setError('Error loading dashboard statistics.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) return <div style={{ padding: '20px' }}>Loading Admin Dashboard...</div>;
  if (error) return <div className="error-message" style={{ padding: '20px' }}>{error}</div>;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h1>Admin Dashboard</h1>
          <p>Overview of the MPOnline Learning Management System</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card card">
          <div>
            <h3 style={{ fontSize: '28px', fontWeight: '800' }}>{stats.employees}</h3>
            <p style={{ color: 'var(--text-muted)' }}>Employees</p>
          </div>
          <div className="stat-icon">
            <Users size={24} />
          </div>
        </div>

        <div className="stat-card card">
          <div>
            <h3 style={{ fontSize: '28px', fontWeight: '800' }}>{stats.managers}</h3>
            <p style={{ color: 'var(--text-muted)' }}>Managers</p>
          </div>
          <div className="stat-icon">
            <Shield size={24} />
          </div>
        </div>

        <div className="stat-card card">
          <div>
            <h3 style={{ fontSize: '28px', fontWeight: '800' }}>{stats.courses}</h3>
            <p style={{ color: 'var(--text-muted)' }}>Courses</p>
          </div>
          <div className="stat-icon">
            <BookOpen size={24} />
          </div>
        </div>

        <div className="stat-card card">
          <div>
            <h3 style={{ fontSize: '28px', fontWeight: '800' }}>{stats.pendingRequests}</h3>
            <p style={{ color: 'var(--text-muted)' }}>Pending Requests</p>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' }}>
            <GitPullRequest size={24} />
          </div>
        </div>

        <div className="stat-card card">
          <div>
            <h3 style={{ fontSize: '28px', fontWeight: '800' }}>{stats.enrollments}</h3>
            <p style={{ color: 'var(--text-muted)' }}>Active Assignments</p>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
            <BookmarkCheck size={24} />
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '20px' }}>
        <h2 style={{ marginBottom: '20px', color: 'var(--secondary)' }}>System Quick Start Guide</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div>
            <h4 style={{ fontWeight: '700', marginBottom: '8px', color: 'var(--primary)' }}>1. Create Accounts</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
              Head to **User Management** to create Managers and Employees. Standard employees cannot register themselves, ensuring security.
            </p>
          </div>
          <div>
            <h4 style={{ fontWeight: '700', marginBottom: '8px', color: 'var(--primary)' }}>2. Manage Courses</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
              Go to **Course Management** to add training courses, upload video modules in sequential order, attach documents, and configure quizzes.
            </p>
          </div>
          <div>
            <h4 style={{ fontWeight: '700', marginBottom: '8px', color: 'var(--primary)' }}>3. Review Requests</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
              Keep track of pending employee course requests in **Course Requests** to approve enrollments or reject with comments.
            </p>
          </div>
          <div>
            <h4 style={{ fontWeight: '700', marginBottom: '8px', color: 'var(--primary)' }}>4. Audit Progress</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
              Check **Progress Overview** for detailed percentages, watched videos count, and test-passed stats for all employees.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
