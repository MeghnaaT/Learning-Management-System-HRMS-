import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const validateForm = () => {
    const newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters long';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setServerError('');

    try {
      const response = await axios.post(`${API_BASE_URL}/auth/login`, {
        email,
        password
      });

      const { token, user } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      // Role based redirect
      if (user.role === 'Admin') {
        navigate('/admin/dashboard');
      } else if (user.role === 'Manager') {
        navigate('/manager/dashboard');
      } else if (user.role === 'Employee') {
        navigate('/employee/dashboard');
      } else {
        navigate('/unauthorized');
      }
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setServerError(err.response.data.message);
      } else if (err.response && err.response.status === 401) {
        setServerError('Invalid email or password');
      } else {
        setServerError('Cannot connect to LMS server. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Disable submit if fields are empty or have active validation errors
  const isFormInvalid = !email || !password || errors.email || errors.password;

  return (
    <div style={{
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1E3A8A 0%, #0F172A 100%)',
      padding: '20px'
    }}>
      <div className="card" style={{
        width: '100%', 
        maxWidth: '450px', 
        padding: '40px',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)',
        borderRadius: '16px'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h2 style={{ fontSize: '28px', color: '#1E3A8A', fontWeight: '800' }}>MPOnline LMS</h2>
          <p style={{ color: '#64748B', marginTop: '5px' }}>Sign in to access your dashboard</p>
        </div>

        {serverError && (
          <div style={{
            backgroundColor: '#FEE2E2', 
            color: '#DC2626', 
            padding: '12px 16px', 
            borderRadius: '8px', 
            marginBottom: '20px',
            fontSize: '14px',
            fontWeight: '600'
          }}>
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              placeholder="e.g., employee@mponline.gov.in"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) validateForm();
              }}
              style={{ borderColor: errors.email ? '#EF4444' : '' }}
            />
            {errors.email && <span className="error-message">{errors.email}</span>}
          </div>

          <div className="form-group" style={{ marginBottom: '30px' }}>
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) validateForm();
              }}
              style={{ borderColor: errors.password ? '#EF4444' : '' }}
            />
            {errors.password && <span className="error-message">{errors.password}</span>}
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', padding: '14px' }}
            disabled={isFormInvalid || loading}
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div style={{ marginTop: '25px', textAlign: 'center', fontSize: '13px', color: '#94A3B8' }}>
          <span>Seeded Admin: <strong>admin@mponline.gov.in</strong> / <strong>Admin@12345</strong></span>
        </div>
      </div>
    </div>
  );
}
