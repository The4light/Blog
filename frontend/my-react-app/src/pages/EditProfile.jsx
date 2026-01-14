// src/pages/EditProfile.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { uploadToCloudinary } from '../utils/cloudinary';
import '../styles/profile.css';

export default function EditProfile() {
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const getUserIdFromToken = () => {
    const token = localStorage.getItem('token');
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.id;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    API.get('/users/me')
      .then(res => {
        setUsername(res.data.username);
        setBio(res.data.bio || '');
        setAvatar(res.data.avatar || '');
        setCoverImage(res.data.coverImage || '');
      })
      .catch(() => navigate('/lace'));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let avatarUrl = avatar;
      let coverUrl = coverImage;

      if (avatarFile) {
        avatarUrl = await uploadToCloudinary(avatarFile);
      }
      if (coverFile) {
        coverUrl = await uploadToCloudinary(coverFile);
      }

      await API.put('/users/me', { username, bio, avatar: avatarUrl, coverImage: coverUrl });
      const userId = getUserIdFromToken();
      if (userId) {
        navigate(`/user/${userId}`);
      } else {
        navigate('/lace');
      }
    } catch (err) {
      console.error('Update error:', err);
      alert('Update failed: ' + (err.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = (e) => {
    setAvatarFile(e.target.files[0]);
  };

  const handleCoverChange = (e) => {
    setCoverFile(e.target.files[0]);
  };

  return (
    <div className="edit-profile">
      <h1>Edit Profile</h1>
      <form onSubmit={handleSubmit}>
        {/* Cover Image */}
        <div className="form-group">
          <label>Cover Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleCoverChange}
          />
          {coverImage && (
            <img 
              src={coverImage} 
              alt="Cover preview" 
              style={{ width: '100%', marginTop: '8px', borderRadius: '4px' }} 
            />
          )}
        </div>

        {/* Avatar */}
        <div className="form-group">
          <label>Avatar</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleAvatarChange}
          />
          {avatar && (
            <img 
              src={avatar} 
              alt="Avatar preview" 
              style={{ width: '80px', height: '80px', marginTop: '8px', borderRadius: '50%' }} 
            />
          )}
        </div>

        <div className="form-group">
          <label>Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label>Bio</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={4}
          />
        </div>
        <button type="submit" disabled={loading}>
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}