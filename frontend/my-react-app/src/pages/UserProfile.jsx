// src/pages/UserProfile.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import '../styles/profile.css';

export default function UserProfile() {
  const { username: param } = useParams(); // now using :username (could be ID or username)
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [lacePosts, setLacePosts] = useState([]);
  const [blogPosts, setBlogPosts] = useState([]);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscriberCount, setSubscriberCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const getCurrentUserId = () => {
    const token = localStorage.getItem('token');
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.id;
    } catch {
      return null;
    }
  };

  // Helper: check if string looks like a MongoDB ObjectId
  const isObjectId = (str) => {
    return /^[0-9a-fA-F]{24}$/.test(str);
  };
useEffect(() => {
  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      let userData;
      if (isObjectId(param)) {
        const userRes = await API.get(`/users/${param}`);
        userData = userRes.data;
      } else {
        const userRes = await API.get(`/users/by-username/${param}`);
        userData = userRes.data;
      }
      setUser(userData);
      setSubscriberCount(userData.subscriberCount || 0);

      // Fetch posts
      const laceRes = await API.get('/lace');
      const blogRes = await API.get('/posts');
      const userLace = laceRes.data.filter(post => post.author?._id === userData._id);
      const userBlogs = blogRes.data.filter(post => post.author?._id === userData._id);
      setLacePosts(userLace);
      setBlogPosts(userBlogs);

      const currentUserId = getCurrentUserId();
      if (currentUserId && currentUserId !== userData._id) {
        const subscribers = Array.isArray(userData.subscribers) ? userData.subscribers : [];
        setIsSubscribed(subscribers.includes(currentUserId));
      }
    } catch (error) {
      console.error('Failed to load profile', error);
      navigate('/lace');
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ ALWAYS refetch — even if param didn't change
  fetchProfile();
}, [param]); // Keep this dependency

  const toggleSubscribe = async () => {
    const currentUserId = getCurrentUserId();
    if (!currentUserId) {
      alert('Please log in to subscribe');
      return;
    }
    try {
      // Always use user._id for subscription (backend expects ID)
      const res = await API.post(`/users/${user._id}/subscribe`);
      setIsSubscribed(res.data.subscribed);
      setSubscriberCount(res.data.subscriberCount);
    } catch (err) {
      console.error('Failed to update subscription', err);
      alert('Failed to update subscription');
    }
  };

  if (isLoading) return <p className="loading">Loading...</p>;
  if (!user) return <p className="loading">User not found.</p>;

  const currentUserId = getCurrentUserId();
  const isOwnProfile = currentUserId === user._id;

  return (
    <div className="user-profile">
      <div 
        className="profile-cover"
        style={{ 
          backgroundImage: `url(${user.coverImage || '/default-cover.jpg'})` 
        }}
      />
      <div className="profile-header">
        <img
          src={user.avatar || '/default-avatar.png'}
          alt={user.username}
          className="profile-avatar"
        />
        <div className="profile-info">
          <h1>{user.username}</h1>
          <p className="handle">@{user.username}</p>
          <p className="bio">{user.bio || 'No bio yet.'}</p>
          <div className="profile-stats">
            <span>{lacePosts.length + blogPosts.length} {lacePosts.length + blogPosts.length === 1 ? 'post' : 'posts'}</span>
            <span>{subscriberCount} {subscriberCount === 1 ? 'subscriber' : 'subscribers'}</span>
          </div>
        </div>
        <div className="profile-actions">
          {isOwnProfile ? (
            <>
              <button className="btn primary" onClick={() => navigate('/lace')}>
                Create Post
              </button>
              <button className="btn secondary" onClick={() => navigate('/profile/edit')}>
                Edit Profile
              </button>
            </>
          ) : (
            <button
              className={`btn ${isSubscribed ? 'subscribed' : 'primary'}`}
              onClick={toggleSubscribe}
            >
              {isSubscribed ? 'Subscribed' : 'Subscribe'}
            </button>
          )}
        </div>
      </div>

      <div className="profile-posts">
        <h2>Posts</h2>
        {lacePosts.length === 0 && blogPosts.length === 0 ? (
          <p>No posts yet.</p>
        ) : (
          [...lacePosts, ...blogPosts]
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .map(post => {
              const isLacePost = post.imageUrl !== undefined;
              return (
                <div
                  key={post._id}
                  className="post-preview"
                  onClick={() => {
                    if (isLacePost) {
                      navigate(`/lace/post/${post._id}`);
                    } else {
                      navigate(`/post/${post._id}`);
                    }
                  }}
                >
                  <h3>{post.title || 'Untitled'}</h3>
                  <p>
                    {typeof post.content === 'string'
                      ? post.content.replace(/<[^>]+>/g, '').substring(0, 120) + '...'
                      : '...'}
                  </p>
                  <small>{new Date(post.createdAt).toLocaleDateString()}</small>
                </div>
              );
            })
        )}
      </div>
    </div>
  );
}