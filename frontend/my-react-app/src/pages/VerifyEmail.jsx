// src/pages/VerifyEmail.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import API from '../api/axios';

export default function VerifyEmail() {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  // Removed unused token state
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const t = searchParams.get('token');
    if (t) {
      verifyEmail(t);
    } else {
      setMessage('❌ Invalid verification link.');
      setLoading(false);
    }
  }, [searchParams]);

  const verifyEmail = async (token) => {
    try {
      await API.post('/auth/verify-email', { token });
      setMessage('✅ Email verified successfully! Redirecting to home...');
      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      setMessage('❌ Invalid or expired verification link.',err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 450, margin: '60px auto', padding: '20px', textAlign: 'center' }}>
      <h2>Email Verification</h2>
      
      {loading ? (
        <p>Verifying your email...</p>
      ) : (
        <>
          <p style={{ color: message.includes('✅') ? '#16a34a' : '#dc2626' }}>
            {message}
          </p>
          {!message.includes('✅') && (
            <button
              onClick={() => navigate('/login')}
              style={{
                marginTop: '24px',
                background: '#2563eb',
                color: 'white',
                border: 'none',
                padding: '10px 20px',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            >
              Go to Login
            </button>
          )}
        </>
      )}
    </div>
  );
}