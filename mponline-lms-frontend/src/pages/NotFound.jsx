import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div style={{
      display: 'flex', 
      flexDirection: 'column',
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '100vh',
      textAlign: 'center',
      padding: '20px'
    }}>
      <h1 style={{ fontSize: '72px', color: '#1E3A8A', fontWeight: '800' }}>404</h1>
      <h2 style={{ fontSize: '24px', margin: '15px 0' }}>Page Not Found</h2>
      <p style={{ color: '#64748B', maxWidth: '400px', marginBottom: '30px' }}>
        The page you are looking for does not exist or has been moved.
      </p>
      <Link to="/login" className="btn btn-primary">
        Go Back to Login
      </Link>
    </div>
  );
}
