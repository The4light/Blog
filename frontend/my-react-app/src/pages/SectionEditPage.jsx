import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import "../styles/SectionEdit.css"

export default function SectionEditPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', description: '' });

  useEffect(() => {
    API.get(`/sections/slug/${slug}`)
      .then(res => setForm({ name: res.data.name, description: res.data.description }))
      .catch(err => console.error('Error fetching section:', err));
  }, [slug]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const section = await API.get(`/sections/slug/${slug}`);
      await API.put(`/sections/${section.data._id}`, form);
      navigate(`/sections/${slug}`);
    } catch (err) {
      console.error('Error updating section:', err);
      alert('Update failed');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Delete this section?')) {
      try {
        const section = await API.get(`/sections/slug/${slug}`);
        await API.delete(`/sections/${section.data._id}`);
        navigate('/sections');
      } catch (err) {
        console.error('Error deleting section:', err);
      }
    }
  };

return (
  <div className="section-edit-container">
    <h1>Edit Section</h1>
    <form onSubmit={handleUpdate}>
      <label>Section Name</label>
       <input
        type="text"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
      />
      
      <label>Description</label>
       <textarea
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
      />
      
      <div className="section-edit-actions">
        <button type="submit" className="save">Update</button>
        <button type="button" className="delete" onClick={handleDelete}>
          Delete Section
        </button>
      </div>
    </form>
  </div>
);
}


