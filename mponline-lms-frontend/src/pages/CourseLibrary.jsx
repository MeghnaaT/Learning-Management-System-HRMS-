import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL, UPLOADS_BASE_URL } from '../config';
import { BookOpen, GitPullRequest, Check } from 'lucide-react';

export default function CourseLibrary() {
  const [courses, setCourses] = useState([]);
  const [myEnrollments, setMyEnrollments] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchLibraryData = async () => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));
    
    const headers = { Authorization: `Bearer ${token}` };

    try {
      const [coursesRes, enrollsRes, reqsRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/courses`, { headers }),
        axios.get(`${API_BASE_URL}/enrollments/${user.id}`, { headers }),
        axios.get(`${API_BASE_URL}/requests/my-requests`, { headers })
      ]);

      setCourses(coursesRes.data);
      setMyEnrollments(enrollsRes.data);
      setMyRequests(reqsRes.data);
    } catch (err) {
      setError('Failed to fetch course library catalog.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLibraryData();
  }, []);

  const handleRequestEnrollment = async (courseId) => {
    const token = localStorage.getItem('token');
    try {
      await axios.post(
        `${API_BASE_URL}/requests`, 
        { courseId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showToast('Enrollment request submitted to Manager/Admin');
      fetchLibraryData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit request.', 'error');
    }
  };

  const getCourseStatus = (courseId) => {
    // Check if enrolled
    const isEnrolled = myEnrollments.some(e => e.courseId === courseId);
    if (isEnrolled) return { label: 'Enrolled', style: 'badge-completed', buttonDisabled: true, icon: <Check size={14} /> };

    // Check if pending request
    const pendingRequest = myRequests.find(r => r.courseId === courseId && r.status === 'pending');
    if (pendingRequest) return { label: 'Requested (Pending)', style: 'badge-pending', buttonDisabled: true };

    // Check if rejected
    const rejectedRequest = myRequests.find(r => r.courseId === courseId && r.status === 'rejected');
    if (rejectedRequest) return { label: 'Rejected', style: 'badge-rejected', buttonDisabled: false, reason: rejectedRequest.rejectionReason };

    return { label: 'Request Enrollment', buttonDisabled: false };
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h1>Course Library</h1>
          <p>Explore all available training modules and submit enrollment requests</p>
        </div>
      </div>

      {loading ? (
        <div>Loading course catalogue...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : courses.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          No courses are currently available.
        </div>
      ) : (
        <div className="grid">
          {courses.map((course) => {
            const statusInfo = getCourseStatus(course.id);
            return (
              <div key={course.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ position: 'relative', width: '100%', height: '180px', borderRadius: '8px', overflow: 'hidden', marginBottom: '16px' }}>
                  <img 
                    src={`${UPLOADS_BASE_URL}${course.thumbnailUrl}`} 
                    alt={course.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <span className="badge badge-completed" style={{ position: 'absolute', top: '10px', right: '10px' }}>
                    {course.category}
                  </span>
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>{course.title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '13px', flexGrow: 1, marginBottom: '20px' }}>
                  {course.description}
                </p>

                {statusInfo.reason && (
                  <div style={{ fontSize: '12px', background: '#FEE2E2', color: '#DC2626', padding: '8px', borderRadius: '6px', marginBottom: '15px' }}>
                    <strong>Rejection reason:</strong> {statusInfo.reason}
                  </div>
                )}
                
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '15px' }}>
                  {statusInfo.style ? (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className={`badge ${statusInfo.style}`} style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                        {statusInfo.icon}
                        {statusInfo.label}
                      </span>
                      {statusInfo.label === 'Rejected' && (
                        <button 
                          onClick={() => handleRequestEnrollment(course.id)}
                          className="btn btn-primary"
                          style={{ padding: '8px 16px', fontSize: '13px' }}
                        >
                          Request Again
                        </button>
                      )}
                    </div>
                  ) : (
                    <button 
                      onClick={() => handleRequestEnrollment(course.id)}
                      className="btn btn-primary"
                      style={{ width: '100%' }}
                      disabled={statusInfo.buttonDisabled}
                    >
                      <GitPullRequest size={16} />
                      <span>{statusInfo.label}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="toast-container">
          <div className={`toast toast-${toast.type}`}>
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
}
