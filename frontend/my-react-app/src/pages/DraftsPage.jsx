// src/pages/DraftsPage.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';

const htmlToPlainText = (html) => {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .substring(0, 100);
};

export default function DraftsPage() {
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchDrafts = async () => {
    try {
      const res = await API.get('/posts/drafts');
      setDrafts(res.data);
    } catch (err) {
      console.error('Failed to load drafts:', err);
      alert('Failed to load drafts. Are you logged in?');
    } finally {
      setLoading(false);
    }
  };

  const publishDraft = async (id) => {
    try {
      await API.patch(`/posts/${id}/publish`);
      fetchDrafts();
    } catch (err) {
      console.error('Publish failed:', err);
      alert('Failed to publish draft');
    }
  };

  const deleteDraft = async (id) => {
    if (!window.confirm('Delete this draft permanently?')) return;
    try {
      await API.delete(`/posts/${id}`);
      fetchDrafts();
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Failed to delete draft');
    }
  };

  useEffect(() => {
    fetchDrafts();
  }, []);

  if (loading) {
    return (
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '40px', textAlign: 'center' }}>
        <p>Loading your drafts...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1>Drafts</h1>
        <button 
          onClick={() => navigate('/posts')}
          style={{ 
            background: '#2563eb', 
            color: 'white', 
            border: 'none', 
            padding: '8px 16px', 
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          + New Draft
        </button>
      </div>

      {drafts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
          <p>You don’t have any drafts yet.</p>
          <button 
            onClick={() => navigate('/posts')}
            style={{ 
              color: '#2563eb', 
              background: 'none', 
              border: 'none', 
              cursor: 'pointer',
              fontWeight: '500',
              marginTop: '12px'
            }}
          >
            Create your first draft
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {drafts.map(draft => (
            <div 
              key={draft._id} 
              style={{ 
                padding: '20px', 
                border: '1px solid #e2e8f0', 
                borderRadius: '12px',
                background: '#fff'
              }}
            >
              <h3 style={{ margin: '0 0 12px' }}>{draft.title || 'Untitled'}</h3>
              <p style={{ color: '#475569', lineHeight: 1.6, margin: '0 0 16px' }}>
                {htmlToPlainText(draft.content)}...
              </p>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button 
                  onClick={() => navigate(`/posts/edit/${draft._id}`)}
                  style={{ 
                    padding: '6px 12px', 
                    background: '#f1f5f9', 
                    color: '#334155',
                    border: '1px solid #cbd5e1', 
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.875rem'
                  }}
                >
                  Edit
                </button>
                <button 
                  onClick={() => publishDraft(draft._id)}
                  style={{ 
                    padding: '6px 12px', 
                    background: '#2563eb', 
                    color: 'white', 
                    border: 'none', 
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.875rem'
                  }}
                >
                  Publish Now
                </button>
                <button 
                  onClick={() => deleteDraft(draft._id)}
                  style={{ 
                    padding: '6px 12px', 
                    background: '#fee2e2', 
                    color: '#ef4444', 
                    border: 'none', 
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.875rem'
                  }}
                >
                  Delete
                </button>
                {draft.scheduledAt && (
                  <span style={{ 
                    color: '#6b7280', 
                    fontSize: '0.875rem',
                    alignSelf: 'center'
                  }}>
                    📅 Scheduled for {new Date(draft.scheduledAt).toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}