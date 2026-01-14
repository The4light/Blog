// src/pages/ForgotPassword.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await API.post('/auth/forgot-password', { email });
      setMessage('✅ Password reset link sent to your email!');
    } catch (err) {
      setMessage('❌ Email not found. Please check and try again.', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 450, margin: '60px auto', padding: '20px' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '24px' }}>Forgot Password?</h2>
      <p style={{ textAlign: 'center', color: '#6b7280', marginBottom: '24px' }}>
        Enter your email and we’ll send you a link to reset your password.
      </p>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '16px' }}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email address"
            required
            style={{
              width: '100%',
              padding: '12px',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '1rem'
            }}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '12px',
            background: '#2563eb',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '1rem',
            fontWeight: '600',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Sending...' : 'Send Reset Link'}
        </button>
      </form>

      {message && (
        <p style={{ 
          marginTop: '16px', 
          textAlign: 'center', 
          color: message.includes('✅') ? '#16a34a' : '#dc2626' 
        }}>
          {message}
        </p>
      )}

      <div style={{ marginTop: '24px', textAlign: 'center' }}>
        <button
          onClick={() => navigate('/login')}
          style={{
            background: 'none',
            border: 'none',
            color: '#2563eb',
            fontSize: '0.95rem',
            cursor: 'pointer'
          }}
        >
          ← Back to Login
        </button>
      </div>
    </div>
  );
}