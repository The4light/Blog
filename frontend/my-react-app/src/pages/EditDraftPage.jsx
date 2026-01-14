// src/pages/EditDraftPage.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import API from '../api/axios';

export default function EditDraftPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDraft = async () => {
      try {
        // ✅ Use dedicated draft route
        const res = await API.get(`/posts/drafts/${id}`);
        setTitle(res.data.title || '');
        setContent(res.data.content || '');
        if (res.data.scheduledAt) {
          setScheduledAt(new Date(res.data.scheduledAt).toISOString().slice(0, 16));
        }
      } catch (err) {
        console.log(err)
        alert('Draft not found');
        navigate('/drafts');
      } finally {
        setLoading(false);
      }
    };
    fetchDraft();
  }, [id, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // ✅ Use dedicated draft update route
      await API.put(`/posts/drafts/${id}`, {
        title,
        content,
        ...(scheduledAt && { scheduledAt })
      });
      navigate('/drafts');
    } catch (err) {
        console.log(err)
      alert('Failed to update draft');
    }
  };

  if (loading) return <p style={{ padding: '40px' }}>Loading...</p>;

  return (
    <div className="create-post-page">
      <h2>Edit Draft ✍️</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Post title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <ReactQuill
          theme="snow"
          value={content}
          onChange={setContent}
          modules={{
            toolbar: [
              [{ header: [1, 2, 3, false] }],
              ['bold', 'italic', 'underline', 'strike'],
              [{ list: 'ordered' }, { list: 'bullet' }],
              ['link', 'image'],
              ['clean'],
            ],
          }}
        />
        <div style={{ marginTop: '16px' }}>
          <label>Schedule for later (optional):</label>
          <input
            type="datetime-local"
            value={scheduledAt}
            onChange={(e) => setScheduledAt(e.target.value)}
            style={{ marginLeft: '8px', padding: '4px' }}
          />
        </div>
        <button type="submit">Save Draft</button>
      </form>
    </div>
  );
}