import React from 'react';
import { Link } from 'react-router-dom';

export default function Unauthorized() {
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
      <h1 style={{ fontSize: '72px', color: '#EF4444', fontWeight: '800' }}>403</h1>
      <h2 style={{ fontSize: '24px', margin: '15px 0' }}>Access Denied</h2>
      <p style={{ color: '#64748B', maxWidth: '400px', marginBottom: '30px' }}>
        You do not have the required permissions to view this resource.
      </p>
      <Link to="/login" className="btn btn-primary">
        Go Back to Login
      </Link>
    </div>
  );
}
