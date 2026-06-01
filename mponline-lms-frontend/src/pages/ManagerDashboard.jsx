import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { Users, BookmarkCheck, GitPullRequest, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ManagerDashboard() {
  const [stats, setStats] = useState({
    teamSize: 0,
    activeEnrollments: 0,
    pendingRequests: 0
  });
  const [teamProgress, setTeamProgress] = useState([]);
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchManagerData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };

        const [usersRes, coursesRes, requestsRes, enrollmentsRes, progRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/users`, { headers }),
          axios.get(`${API_BASE_URL}/courses`, { headers }),
          axios.get(`${API_BASE_URL}/requests`, { headers }),
          axios.get(`${API_BASE_URL}/enrollments`, { headers }),
          axios.get(`${API_BASE_URL}/progress`, { headers })
        ]);

        const employees = usersRes.data.filter(u => u.role === 'Employee');
        const teamSize = employees.length;
        const activeEnrollments = enrollmentsRes.data.length;
        const pendingRequests = requestsRes.data.length;

        setStats({
          teamSize,
          activeEnrollments,
          pendingRequests
        });

        setCourses(coursesRes.data);
        setUsers(employees);
        setTeamProgress(progRes.data);
      } catch (err) {
        console.error(err);
        setError('Error fetching team dashboard details.');
      } finally {
        setLoading(false);
      }
    };

    fetchManagerData();
  }, []);

  const getEmployeeName = (employeeId) => {
    const user = users.find(u => u.id === employeeId);
    return user ? user.name : 'Unknown';
  };

  const getCourseTitle = (courseId) => {
    const course = courses.find(c => c.id === courseId);
    return course ? course.title : 'Unknown';
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading Team Dashboard...</div>;
  if (error) return <div className="error-message" style={{ padding: '20px' }}>{error}</div>;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h1>Manager Dashboard</h1>
          <p>Supervise your team's learning, approve course requests, and track completion</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card card">
          <div>
            <h3 style={{ fontSize: '28px', fontWeight: '800' }}>{stats.teamSize}</h3>
            <p style={{ color: 'var(--text-muted)' }}>My Team (Employees)</p>
          </div>
          <div className="stat-icon">
            <Users size={24} />
          </div>
        </div>

        <div className="stat-card card">
          <div>
            <h3 style={{ fontSize: '28px', fontWeight: '800' }}>{stats.activeEnrollments}</h3>
            <p style={{ color: 'var(--text-muted)' }}>Assigned Courses</p>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
            <BookmarkCheck size={24} />
          </div>
        </div>

        <div className="stat-card card">
          <div>
            <h3 style={{ fontSize: '28px', fontWeight: '800' }}>{stats.pendingRequests}</h3>
            <p style={{ color: 'var(--text-muted)' }}>Course Requests</p>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' }}>
            <GitPullRequest size={24} />
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px', marginTop: '30px' }}>
        <div className="card">
          <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '20px', color: 'var(--secondary)' }}>Team Progress Tracker</h2>
          {teamProgress.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No courses currently assigned to employees.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {teamProgress.slice(0, 5).map((item) => (
                <div key={item.id} style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '15px', background: '#F8FAFC', borderRadius: '8px', border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '600' }}>
                    <span>{getEmployeeName(item.employeeId)}</span>
                    <span style={{ color: 'var(--primary)' }}>{item.completionPercentage}%</span>
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                    Course: <strong>{getCourseTitle(item.courseId)}</strong>
                  </div>
                  <div className="progress-bar-container">
                    <div className="progress-bar-fill" style={{ width: `${item.completionPercentage}%` }}></div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                    <span>{item.completedVideos} of {item.totalVideos} videos watched</span>
                    <span className={`badge ${item.courseCompleted ? 'badge-completed' : 'badge-pending'}`}>
                      {item.courseCompleted ? 'Completed' : 'In Progress'}
                    </span>
                  </div>
                </div>
              ))}
              {teamProgress.length > 5 && (
                <Link to="/manager/progress" style={{ textAlign: 'center', fontWeight: '600', color: 'var(--primary)', textDecoration: 'none', marginTop: '10px' }}>
                  View All Team Records ({teamProgress.length}) →
                </Link>
              )}
            </div>
          )}
        </div>

        <div className="card" style={{ height: 'fit-content' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '20px', color: 'var(--secondary)' }}>Quick Links</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <Link to="/manager/assign" className="btn btn-secondary" style={{ textDecoration: 'none', textAlign: 'left' }}>
              + Assign a New Course
            </Link>
            <Link to="/manager/requests" className="btn btn-secondary" style={{ textDecoration: 'none', textAlign: 'left' }}>
              ✓ View Course Requests ({stats.pendingRequests})
            </Link>
            <Link to="/manager/progress" className="btn btn-primary" style={{ textDecoration: 'none' }}>
              <BarChart3 size={16} /> Detailed Progress Report
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
