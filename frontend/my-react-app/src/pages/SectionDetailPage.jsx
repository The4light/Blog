import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { Heart, MessageCircle, Edit, Trash2, Send } from 'lucide-react';
import API from '../api/axios';
import { isOwner } from '../utils/user';

export default function SectionDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [section, setSection] = useState(null);
  const [posts, setPosts] = useState([]);
  const [form, setForm] = useState({ title: '', content: '' });
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const getCurrentUserId = () => {
    const token = localStorage.getItem('token');
    if (!token) return null;
    try {
      const payloadBase64 = token.split('.')[1];
      const payload = JSON.parse(atob(payloadBase64));
      return payload.id;
    } catch {
      return null;
    }
  };

  const currentUserId = getCurrentUserId();

  const fetchSectionData = async () => {
    try {
      const res = await API.get(`/sections/slug/${slug}/posts`);
      const postsWithComments = await Promise.all(
        res.data.posts.map(async (post) => {
          try {
            const commentRes = await API.get(`/comments/${post._id}`);
            return { ...post, commentCount: commentRes.data.length };
          } catch {
            return { ...post, commentCount: 0 };
          }
        })
      );
      setSection(res.data.section);
      setPosts(postsWithComments);
    } catch (err) {
      console.error('Error fetching section:', err);
    }
  };

  useEffect(() => {
    const handleSidebarToggle = () => {
      setSidebarOpen(window.sidebarOpen);
    };
    
    window.addEventListener('sidebarToggle', handleSidebarToggle);
    setSidebarOpen(window.sidebarOpen !== false);
    
    return () => window.removeEventListener('sidebarToggle', handleSidebarToggle);
  }, []);

  useEffect(() => {
    fetchSectionData();
  }, [slug]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      alert('Please enter a title and content');
      return;
    }
    setLoading(true);
    try {
      await API.post(`/sections/slug/${slug}/posts`, form);
      setForm({ title: '', content: '' });
      await fetchSectionData();
    } catch (err) {
      console.error('Error creating post:', err);
      alert(err.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSection = async () => {
    if (!window.confirm('Delete this section and all its posts?')) return;
    try {
      await API.delete(`/sections/${section._id}`);
      navigate('/sections');
    } catch (err) {
      alert('Failed to delete section', err);
    }
  };

  const toggleLike = async (postId) => {
    if (!currentUserId) {
      alert('Please log in to like posts');
      return;
    }
    try {
      await API.post(`/posts/${postId}/like`);
      await fetchSectionData();
    } catch (err) {
      console.error('Error toggling like:', err);
      alert('Failed to update like. Please try again.');
    }
  };

  if (!section) {
    return (
      <div className={`min-h-screen bg-white transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'} flex items-center justify-center`}>
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Loading section...</p>
        </div>
      </div>
    );
  }

  const isCreator = isOwner(section.createdBy?._id);

  return (
    <div className={`min-h-screen bg-gray-50 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`}>
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">{section.name}</h1>
          <p className="text-gray-600 text-lg mb-4">{section.description}</p>
          
          {isCreator && (
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate(`/sections/${section.slug}/edit`)}
                className="flex items-center gap-2 px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white font-medium rounded-lg transition-colors"
              >
                <Edit size={18} />
                Edit Section
              </button>
              <button
                onClick={handleDeleteSection}
                className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-medium rounded-lg transition-colors"
              >
                <Trash2 size={18} />
                Delete Section
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Posts List */}
        <div className="mb-8 space-y-4">
          {posts.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
              <MessageCircle size={48} className="text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No posts yet. Create one below!</p>
            </div>
          ) : (
            posts.map((post) => {
              const userLiked = post.likes?.some(id => id === currentUserId);
              const likeCount = post.likes?.length || 0;

              return (
                <article
                  key={post._id}
                  className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md hover:border-teal-200 transition-all"
                >
                  <Link to={`/post/${post._id}`}>
                    <h3 className="text-xl font-bold text-gray-900 hover:text-teal-600 transition-colors mb-2">
                      {post.title}
                    </h3>
                  </Link>
                  
                  <p className="text-sm text-gray-600 mb-3">
                    by{' '}
                    <Link
                      to={`/user/${post.author?._id}`}
                      className="font-medium text-teal-600 hover:underline"
                    >
                      {post.author?.username || 'Anonymous'}
                    </Link>
                  </p>

                  <div
                    className="text-gray-700 mb-4 line-clamp-2"
                    dangerouslySetInnerHTML={{ __html: post.content.substring(0, 150) + '...' }}
                  />

                  <div className="flex items-center gap-4 text-gray-500">
                    <button
                      onClick={() => toggleLike(post._id)}
                      disabled={!currentUserId}
                      className={`flex items-center gap-2 transition-colors ${
                        userLiked ? 'text-red-500' : 'hover:text-red-500'
                      } disabled:cursor-not-allowed disabled:opacity-50`}
                    >
                      <Heart size={18} className={userLiked ? 'fill-red-500' : ''} />
                      <span className="text-sm font-medium">{likeCount}</span>
                    </button>

                    <Link
                      to={`/post/${post._id}`}
                      className="flex items-center gap-2 hover:text-teal-500 transition-colors"
                    >
                      <MessageCircle size={18} />
                      <span className="text-sm font-medium">
                        {post.commentCount} {post.commentCount === 1 ? 'comment' : 'comments'}
                      </span>
                    </Link>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Create Post Form */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Create a new post in this section</h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <input
                type="text"
                placeholder="Post title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
            </div>

            <div>
              <style>{`
                .ql-container {
                  min-height: 200px;
                  font-size: 16px;
                }
                .ql-editor {
                  min-height: 200px;
                }
                .ql-editor.ql-blank::before {
                  color: #9ca3af;
                  font-style: normal;
                }
                .ql-toolbar {
                  background: #f9fafb;
                  border: 1px solid #e5e7eb !important;
                  border-bottom: none !important;
                  border-radius: 0.5rem 0.5rem 0 0;
                }
                .ql-container {
                  border: 1px solid #e5e7eb !important;
                  border-radius: 0 0 0.5rem 0.5rem;
                }
              `}</style>
              <ReactQuill
                theme="snow"
                value={form.content}
                onChange={(value) => setForm({ ...form, content: value })}
                placeholder="Write your content here..."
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
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 disabled:from-gray-300 disabled:to-gray-400 text-white font-semibold rounded-lg transition-all disabled:cursor-not-allowed"
            >
              <Send size={18} />
              {loading ? 'Creating...' : 'Create Post'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}