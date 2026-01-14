// src/pages/LoginPage.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios'; // ✅ use your API client

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post('/auth/login', { email, password }); // ✅ no hardcoded URL
      localStorage.setItem('token', res.data.token);
      navigate('/'); // ✅ use navigate, not window.location
    } catch (err) {
      alert(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto' }}>
      <h2>Login</h2>
      <form onSubmit={handleLogin}>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit">Login</button>
        <div style={{ marginTop: '16px', textAlign: 'center' }}>
    <button
        onClick={() => navigate('/forgot-password')}
        style={{
          background: 'none',
          border: 'none',
          color: '#2563eb',
          fontSize: '0.9rem',
          cursor: 'pointer'
        }}
      >
        Forgot password?
      </button>
    </div>
      </form>
    </div>
  );
}