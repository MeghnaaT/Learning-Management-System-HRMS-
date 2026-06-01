import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { UserCheck } from 'lucide-react';

export default function AssignCourse() {
  const [courses, setCourses] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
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
      const [coursesRes, usersRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/courses`, { headers }),
        axios.get(`${API_BASE_URL}/users`, { headers })
      ]);

      setCourses(coursesRes.data);
      setEmployees(usersRes.data.filter(u => u.role === 'Employee'));
    } catch (err) {
      setError('Failed to load courses or employees.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCheckboxChange = (employeeId) => {
    if (selectedEmployees.includes(employeeId)) {
      setSelectedEmployees(selectedEmployees.filter(id => id !== employeeId));
    } else {
      setSelectedEmployees([...selectedEmployees, employeeId]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCourse) {
      showToast('Please select a course to assign', 'error');
      return;
    }
    if (selectedEmployees.length === 0) {
      showToast('Please select at least one employee', 'error');
      return;
    }

    setSubmitting(true);
    const token = localStorage.getItem('token');
    
    try {
      await axios.post(
        `${API_BASE_URL}/enrollments`, 
        { courseId: selectedCourse, employeeIds: selectedEmployees },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showToast('Course assigned successfully');
      setSelectedCourse('');
      setSelectedEmployees([]);
    } catch (err) {
      showToast('Failed to assign course.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h1>Assign Courses</h1>
          <p>Assign learning materials directly to one or more employees</p>
        </div>
      </div>

      {loading ? (
        <div>Loading courses and user directories...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <form onSubmit={handleSubmit} style={{ maxWidth: '600px' }} className="card">
          <div className="form-group" style={{ marginBottom: '25px' }}>
            <label htmlFor="course-select">Select Course</label>
            <select
              id="course-select"
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              required
            >
              <option value="">-- Choose Course --</option>
              {courses.map(c => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: '30px' }}>
            <label style={{ marginBottom: '10px', display: 'block' }}>Select Employees</label>
            {employees.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>No employee accounts exist in database.</p>
            ) : (
              <div style={{ 
                maxHeight: '250px', 
                overflowY: 'auto', 
                border: '1px solid var(--border)', 
                borderRadius: '8px', 
                padding: '12px 16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                background: '#F8FAFC'
              }}>
                {employees.map((emp) => (
                  <label key={emp.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '500', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={selectedEmployees.includes(emp.id)}
                      onChange={() => handleCheckboxChange(emp.id)}
                      style={{ width: 'auto' }}
                    />
                    <div>
                      <div>{emp.name}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{emp.email}</div>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', padding: '14px' }}
            disabled={!selectedCourse || selectedEmployees.length === 0 || submitting}
          >
            <UserCheck size={18} />
            <span>{submitting ? 'Assigning...' : 'Assign Course'}</span>
          </button>
        </form>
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
