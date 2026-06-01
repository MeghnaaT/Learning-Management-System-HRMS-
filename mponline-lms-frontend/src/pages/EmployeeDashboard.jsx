import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL, UPLOADS_BASE_URL } from '../config';
import { BookOpen, Award, CheckCircle, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function EmployeeDashboard() {
  const [progressRecords, setProgressRecords] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchEmployeeDashboard = async () => {
    try {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user'));
      
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch employee's progress records
      const [progRes, coursesRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/progress/${user.id}`, { headers }),
        axios.get(`${API_BASE_URL}/courses`, { headers })
      ]);

      setProgressRecords(progRes.data);
      setCourses(coursesRes.data);
    } catch (err) {
      setError('Failed to fetch learning statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployeeDashboard();
  }, []);

  const getCourseDetails = (courseId) => {
    return courses.find(c => c.id === courseId) || {};
  };

  // Calculations
  const totalAssigned = progressRecords.length;
  const completedCourses = progressRecords.filter(p => p.courseCompleted).length;
  const remainingCourses = totalAssigned - completedCourses;
  
  const overallPercentage = totalAssigned > 0
    ? Math.round(progressRecords.reduce((sum, p) => sum + p.completionPercentage, 0) / totalAssigned)
    : 0;

  if (loading) return <div style={{ padding: '20px' }}>Loading Employee Dashboard...</div>;
  if (error) return <div className="error-message" style={{ padding: '20px' }}>{error}</div>;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h1>My Learning Dashboard</h1>
          <p>Browse your assigned courses, resume lessons, and complete qualifications</p>
        </div>
      </div>

      {/* Profile Overview */}
      <div className="stats-grid" style={{ marginBottom: '40px' }}>
        <div className="stat-card card">
          <div>
            <h3 style={{ fontSize: '28px', fontWeight: '800' }}>{totalAssigned}</h3>
            <p style={{ color: 'var(--text-muted)' }}>Assigned Courses</p>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(15, 82, 186, 0.1)', color: 'var(--primary)' }}>
            <BookOpen size={24} />
          </div>
        </div>

        <div className="stat-card card">
          <div>
            <h3 style={{ fontSize: '28px', fontWeight: '800' }}>{completedCourses}</h3>
            <p style={{ color: 'var(--text-muted)' }}>Completed Courses</p>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
            <CheckCircle size={24} />
          </div>
        </div>

        <div className="stat-card card">
          <div>
            <h3 style={{ fontSize: '28px', fontWeight: '800' }}>{remainingCourses}</h3>
            <p style={{ color: 'var(--text-muted)' }}>Remaining Courses</p>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' }}>
            <Clock size={24} />
          </div>
        </div>

        <div className="stat-card card">
          <div>
            <h3 style={{ fontSize: '28px', fontWeight: '800' }}>{overallPercentage}%</h3>
            <p style={{ color: 'var(--text-muted)' }}>Overall Completion</p>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', color: 'var(--completed)' }}>
            <Award size={24} />
          </div>
        </div>
      </div>

      <h2 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '20px', color: 'var(--secondary)' }}>My Courses</h2>
      
      {progressRecords.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '50px', color: 'var(--text-muted)' }}>
          <p style={{ fontSize: '16px', marginBottom: '20px' }}>No courses are currently assigned to you.</p>
          <Link to="/employee/library" className="btn btn-primary" style={{ textDecoration: 'none' }}>
            Browse Available Courses
          </Link>
        </div>
      ) : (
        <div className="grid">
          {progressRecords.map((record) => {
            const courseDetails = getCourseDetails(record.courseId);
            return (
              <div key={record.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ position: 'relative', width: '100%', height: '180px', borderRadius: '8px', overflow: 'hidden', marginBottom: '16px' }}>
                  <img 
                    src={courseDetails.thumbnailUrl ? `${UPLOADS_BASE_URL}${courseDetails.thumbnailUrl}` : '/placeholder.png'} 
                    alt={courseDetails.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <span className="badge badge-completed" style={{ position: 'absolute', top: '10px', right: '10px' }}>
                    {courseDetails.category}
                  </span>
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>{courseDetails.title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '13px', flexGrow: 1, marginBottom: '20px' }}>
                  {courseDetails.description?.substring(0, 100)}...
                </p>
                
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '15px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '600', fontSize: '14px', marginBottom: '6px' }}>
                    <span>Progress</span>
                    <span>{record.completionPercentage}%</span>
                  </div>
                  
                  <div className="progress-bar-container" style={{ marginBottom: '15px' }}>
                    <div className="progress-bar-fill" style={{ width: `${record.completionPercentage}%` }}></div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '15px' }}>
                    <span>{record.completedVideos} of {record.totalVideos} videos done</span>
                    {record.courseCompleted ? (
                      <span className="badge badge-completed" style={{ background: '#DBEAFE', color: '#1E40AF' }}>Completed</span>
                    ) : (
                      <span className="badge badge-pending">In Progress</span>
                    )}
                  </div>

                  <Link 
                    to={`/employee/player/${record.courseId}`}
                    className="btn btn-primary"
                    style={{ width: '100%', textDecoration: 'none', padding: '10px' }}
                  >
                    {record.completionPercentage === 0 ? 'Start Course' : 'Resume Learning'}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
