import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { UserPlus, Edit, Trash2, ShieldAlert } from 'lucide-react';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Employee');
  const [isActive, setIsActive] = useState(true);
  
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  // Deletion state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_BASE_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data);
    } catch (err) {
      setError('Failed to fetch users list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const validateForm = () => {
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name.trim()) errors.name = 'Name is required';
    
    if (!email) {
      errors.email = 'Email is required';
    } else if (!emailRegex.test(email)) {
      errors.email = 'Invalid email address';
    }

    if (!isEditMode) {
      if (!password) {
        errors.password = 'Password is required';
      } else if (password.length < 8) {
        errors.password = 'Password must be at least 8 characters';
      }
    } else {
      if (password && password.length < 8) {
        errors.password = 'Password must be at least 8 characters if provided';
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleOpenCreateModal = () => {
    setIsEditMode(false);
    setSelectedUserId(null);
    setName('');
    setEmail('');
    setPassword('');
    setRole('Employee');
    setIsActive(true);
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (user) => {
    setIsEditMode(true);
    setSelectedUserId(user.id);
    setName(user.name);
    setEmail(user.email);
    setPassword('');
    setRole(user.role);
    setIsActive(user.isActive);
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    const token = localStorage.getItem('token');
    const headers = { Authorization: `Bearer ${token}` };

    try {
      if (isEditMode) {
        const payload = { name, email, isActive };
        if (password) payload.password = password;

        await axios.put(`${API_BASE_URL}/users/${selectedUserId}`, payload, { headers });
        showToast('User account updated successfully');
      } else {
        const payload = { name, email, password, role };
        await axios.post(`${API_BASE_URL}/users/create`, payload, { headers });
        showToast('New user account created successfully');
      }
      setIsModalOpen(false);
      fetchUsers();
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Operation failed. Check input details.';
      showToast(errMsg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenDeleteConfirm = (user) => {
    setUserToDelete(user);
    setIsDeleteModalOpen(true);
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;

    const token = localStorage.getItem('token');
    try {
      await axios.delete(`${API_BASE_URL}/users/${userToDelete.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      showToast('User account deleted successfully');
      setIsDeleteModalOpen(false);
      setUserToDelete(null);
      fetchUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete user.', 'error');
    }
  };

  const isSubmitDisabled = !name || !email || (!isEditMode && !password) || Object.keys(formErrors).length > 0;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h1>User Management</h1>
          <p>Configure access for managers and employees</p>
        </div>
        <button onClick={handleOpenCreateModal} className="btn btn-primary">
          <UserPlus size={18} />
          <span>Create User</span>
        </button>
      </div>

      {loading ? (
        <div>Loading users directory...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email Address</th>
                <th>Role</th>
                <th>Status</th>
                <th>Created At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td style={{ fontWeight: '600' }}>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <span className="badge badge-completed" style={{ 
                      backgroundColor: user.role === 'Admin' ? '#FEE2E2' : user.role === 'Manager' ? '#DBEAFE' : '#ECFDF5',
                      color: user.role === 'Admin' ? '#991B1B' : user.role === 'Manager' ? '#1E40AF' : '#065F46'
                    }}>
                      {user.role}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${user.isActive ? 'badge-approved' : 'badge-rejected'}`}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button 
                        onClick={() => handleOpenEditModal(user)} 
                        className="btn btn-secondary" 
                        style={{ padding: '6px 12px', fontSize: '13px' }}
                      >
                        <Edit size={14} />
                      </button>
                      {user.role !== 'Admin' && (
                        <button 
                          onClick={() => handleOpenDeleteConfirm(user)} 
                          className="btn btn-danger" 
                          style={{ padding: '6px 12px', fontSize: '13px' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 style={{ marginBottom: '24px', color: 'var(--secondary)' }}>
              {isEditMode ? 'Modify User Profile' : 'Register New User'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="modal-name">Full Name</label>
                <input
                  type="text"
                  id="modal-name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (formErrors.name) validateForm();
                  }}
                  style={{ borderColor: formErrors.name ? '#EF4444' : '' }}
                />
                {formErrors.name && <span className="error-message">{formErrors.name}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="modal-email">Email Address</label>
                <input
                  type="email"
                  id="modal-email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (formErrors.email) validateForm();
                  }}
                  style={{ borderColor: formErrors.email ? '#EF4444' : '' }}
                />
                {formErrors.email && <span className="error-message">{formErrors.email}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="modal-password">
                  {isEditMode ? 'Change Password (leave blank to keep current)' : 'Password'}
                </label>
                <input
                  type="password"
                  id="modal-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (formErrors.password) validateForm();
                  }}
                  placeholder={isEditMode ? '••••••••' : ''}
                  style={{ borderColor: formErrors.password ? '#EF4444' : '' }}
                />
                {formErrors.password && <span className="error-message">{formErrors.password}</span>}
              </div>

              {!isEditMode && (
                <div className="form-group">
                  <label htmlFor="modal-role">System Role</label>
                  <select
                    id="modal-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="Employee">Employee</option>
                    <option value="Manager">Manager</option>
                  </select>
                </div>
              )}

              {isEditMode && (
                <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '10px' }}>
                  <input
                    type="checkbox"
                    id="modal-active"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    style={{ width: 'auto' }}
                  />
                  <label htmlFor="modal-active">Is Account Active?</label>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '15px', marginTop: '30px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitDisabled || submitting}>
                  {submitting ? 'Saving...' : 'Save Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '450px' }}>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <div style={{ color: 'var(--error)', marginBottom: '15px' }}>
                <ShieldAlert size={48} style={{ margin: '0 auto' }} />
              </div>
              <h2 style={{ color: 'var(--text-main)', fontSize: '20px', fontWeight: '700' }}>Confirm Account Deletion</h2>
              <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>
                Are you sure you want to permanently delete **{userToDelete?.name}**? This action is irreversible.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '15px' }}>
              <button 
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setUserToDelete(null);
                }} 
                className="btn btn-secondary"
                style={{ flex: 1 }}
              >
                Cancel
              </button>
              <button onClick={handleDeleteUser} className="btn btn-danger" style={{ flex: 1 }}>
                Delete User
              </button>
            </div>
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
