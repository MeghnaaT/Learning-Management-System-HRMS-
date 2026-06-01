import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { Check, X, ShieldAlert } from 'lucide-react';

export default function CourseRequests() {
  const [requests, setRequests] = useState([]);
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal state
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    const headers = { Authorization: `Bearer ${token}` };

    try {
      const [reqsRes, coursesRes, usersRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/requests`, { headers }),
        axios.get(`${API_BASE_URL}/courses`, { headers }),
        axios.get(`${API_BASE_URL}/users`, { headers })
      ]);

      setRequests(reqsRes.data);
      setCourses(coursesRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      setError('Failed to fetch request queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getCourseTitle = (courseId) => {
    const course = courses.find(c => c.id === courseId);
    return course ? course.title : 'Unknown Course';
  };

  const getEmployeeName = (employeeId) => {
    const user = users.find(u => u.id === employeeId);
    return user ? user.name : 'Unknown Employee';
  };

  const getEmployeeEmail = (employeeId) => {
    const user = users.find(u => u.id === employeeId);
    return user ? user.email : '';
  };

  const handleApprove = async (requestId) => {
    if (!window.confirm('Are you sure you want to approve this enrollment request?')) return;

    const token = localStorage.getItem('token');
    try {
      await axios.put(`${API_BASE_URL}/requests/${requestId}/approve`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      showToast('Enrollment approved successfully');
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to approve request.', 'error');
    }
  };

  const handleOpenRejectModal = (request) => {
    setSelectedRequest(request);
    setRejectionReason('');
    setIsRejectModalOpen(true);
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const token = localStorage.getItem('token');

    try {
      await axios.put(
        `${API_BASE_URL}/requests/${selectedRequest.id}/reject`, 
        { status: 'rejected', rejectionReason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showToast('Enrollment request rejected');
      setIsRejectModalOpen(false);
      setSelectedRequest(null);
      fetchData();
    } catch (err) {
      showToast('Failed to reject request.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h1>Course Requests</h1>
          <p>Review and approve employee course enrollment requests</p>
        </div>
      </div>

      {loading ? (
        <div>Loading enrollment queue...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : requests.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          No pending enrollment requests.
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Employee Name</th>
                <th>Email</th>
                <th>Course Requested</th>
                <th>Request Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <tr key={req.id}>
                  <td style={{ fontWeight: '600' }}>{getEmployeeName(req.employeeId)}</td>
                  <td>{getEmployeeEmail(req.employeeId)}</td>
                  <td style={{ color: 'var(--primary)', fontWeight: '500' }}>{getCourseTitle(req.courseId)}</td>
                  <td>{new Date(req.requestedAt).toLocaleDateString()}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button 
                        onClick={() => handleApprove(req.id)} 
                        className="btn btn-primary" 
                        style={{ padding: '6px 12px', fontSize: '13px', background: 'var(--success)' }}
                      >
                        <Check size={14} /> Approve
                      </button>
                      <button 
                        onClick={() => handleOpenRejectModal(req)} 
                        className="btn btn-danger" 
                        style={{ padding: '6px 12px', fontSize: '13px' }}
                      >
                        <X size={14} /> Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Reject Reason Modal */}
      {isRejectModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '450px' }}>
            <h2 style={{ marginBottom: '16px', color: 'var(--secondary)' }}>Reject Request</h2>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '20px' }}>
              Provide a rejection reason for **{getEmployeeName(selectedRequest?.employeeId)}**'s request to join **{getCourseTitle(selectedRequest?.courseId)}**.
            </p>
            <form onSubmit={handleRejectSubmit}>
              <div className="form-group">
                <label htmlFor="reject-reason">Comments / Rejection Reason</label>
                <textarea
                  id="reject-reason"
                  rows="3"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="e.g., Please complete mandatory compliance courses first."
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '15px', marginTop: '24px' }}>
                <button 
                  type="button" 
                  onClick={() => {
                    setIsRejectModalOpen(false);
                    setSelectedRequest(null);
                  }} 
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-danger"
                  style={{ flex: 1 }}
                  disabled={submitting}
                >
                  {submitting ? 'Rejecting...' : 'Reject Request'}
                </button>
              </div>
            </form>
          </div>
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
