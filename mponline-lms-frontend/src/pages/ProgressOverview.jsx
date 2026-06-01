import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { BarChart3, Search, Filter } from 'lucide-react';

export default function ProgressOverview() {
  const [progressList, setProgressList] = useState([]);
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter states
  const [searchEmployee, setSearchEmployee] = useState('');
  const [filterCourse, setFilterCourse] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    const headers = { Authorization: `Bearer ${token}` };

    try {
      const [progRes, coursesRes, usersRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/progress`, { headers }),
        axios.get(`${API_BASE_URL}/courses`, { headers }),
        axios.get(`${API_BASE_URL}/users`, { headers })
      ]);

      setProgressList(progRes.data);
      setCourses(coursesRes.data);
      setUsers(usersRes.data.filter(u => u.role === 'Employee'));
    } catch (err) {
      setError('Failed to fetch progress information.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getEmployeeName = (employeeId) => {
    const user = users.find(u => u.id === employeeId);
    return user ? user.name : 'Unknown Employee';
  };

  const getCourseTitle = (courseId) => {
    const course = courses.find(c => c.id === courseId);
    return course ? course.title : 'Unknown Course';
  };

  // Filter logic
  const filteredProgress = progressList.filter((p) => {
    const empName = getEmployeeName(p.employeeId).toLowerCase();
    const courseId = p.courseId;
    const isCompleted = p.courseCompleted;

    const matchesEmployee = empName.includes(searchEmployee.toLowerCase());
    const matchesCourse = !filterCourse || courseId === filterCourse;
    
    let matchesStatus = true;
    if (filterStatus === 'completed') {
      matchesStatus = isCompleted;
    } else if (filterStatus === 'inprogress') {
      matchesStatus = !isCompleted;
    }

    return matchesEmployee && matchesCourse && matchesStatus;
  });

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h1>Progress Overview</h1>
          <p>View training achievements, percentage stats, and track employee courses</p>
        </div>
      </div>

      {loading ? (
        <div>Loading progress logs...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <>
          {/* Filter Bar */}
          <div className="card" style={{ marginBottom: '30px', padding: '20px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center' }}>
              <div style={{ flex: '2 1 200px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Search size={14} /> Search Employee
                </label>
                <input 
                  type="text" 
                  value={searchEmployee} 
                  onChange={(e) => setSearchEmployee(e.target.value)} 
                  placeholder="Search by employee name..." 
                />
              </div>

              <div style={{ flex: '1 1 180px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Filter size={14} /> Filter by Course
                </label>
                <select value={filterCourse} onChange={(e) => setFilterCourse(e.target.value)}>
                  <option value="">All Courses</option>
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>

              <div style={{ flex: '1 1 150px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  Status
                </label>
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                  <option value="">All Statuses</option>
                  <option value="completed">Completed</option>
                  <option value="inprogress">In Progress</option>
                </select>
              </div>
            </div>
          </div>

          {filteredProgress.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              No progress logs found matching criteria.
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Course Title</th>
                    <th>Module Progress</th>
                    <th>Completion %</th>
                    <th>Completion Status</th>
                    <th>Completion Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProgress.map((prog) => (
                    <tr key={prog.id}>
                      <td style={{ fontWeight: '600' }}>{getEmployeeName(prog.employeeId)}</td>
                      <td style={{ color: 'var(--secondary)', fontWeight: '500' }}>{getCourseTitle(prog.courseId)}</td>
                      <td>
                        <strong>{prog.completedVideos}</strong> / {prog.totalVideos} videos
                        <div className="progress-bar-container" style={{ width: '120px', marginTop: '6px' }}>
                          <div className="progress-bar-fill" style={{ width: `${prog.completionPercentage}%` }}></div>
                        </div>
                      </td>
                      <td style={{ fontWeight: '700' }}>{prog.completionPercentage}%</td>
                      <td>
                        <span className={`badge ${prog.courseCompleted ? 'badge-completed' : 'badge-pending'}`}>
                          {prog.courseCompleted ? 'Completed' : 'In Progress'}
                        </span>
                      </td>
                      <td>
                        {prog.courseCompleted && prog.completedAt 
                          ? new Date(prog.completedAt).toLocaleDateString() 
                          : '—'
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
