import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Heart, MessageCircle, AlertCircle } from 'lucide-react';
import API from '../api/axios';
import { isOwner } from '../utils/user';

export default function LacePostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const fetchData = async () => {
    try {
      const postRes = await API.get(`/lace/${id}`);
      const commentRes = await API.get(`/lace/${id}/comments`);
      setPost(postRes.data);
      setComments(commentRes.data);
    } catch {
      console.error('Failed to load post');
      navigate('/lace');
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
    fetchData();
    API.post(`/lace/${id}/view`);
  }, [id]);

  const toggleLike = async () => {
    if (!post) return;
    try {
      await API.post(`/lace/${id}/like`);
      fetchData();
    } catch {
      alert('Like failed');
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setLoading(true);
    try {
      const res = await API.post(`/lace/${id}/comments`, { content: newComment });
      setComments([...comments, res.data.comment]);
      setNewComment('');
    } catch {
      alert('Comment failed');
    } finally {
      setLoading(false);
    }
  };

  const getCurrentUserId = () => {
    const token = localStorage.getItem('token');
    if (!token) return null;
    try {
      return JSON.parse(atob(token.split('.')[1])).id;
    } catch {
      return null;
    }
  };

  const currentUserId = getCurrentUserId();
  const userLiked = post?.likes?.some(uid => uid === currentUserId);

  if (!post) {
    return (
      <div className={`min-h-screen bg-white transition-all duration-300 ${sidebarOpen ? '' : 'ml-0'} flex items-center justify-center`}>
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Loading post...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-white transition-all duration-300 ${sidebarOpen ? 'ml-0' : 'ml-0'}`}>
      <div className="max-w-3xl mx-auto px-6 py-6">
        {/* Back Button */}
        <button 
          onClick={() => navigate('/lace')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft size={20} />
          <span className="font-medium">Back to Lace</span>
        </button>

        {/* Post Card */}
        <article className="border border-gray-200 rounded-2xl p-6 mb-6">
          <div className="flex gap-4 mb-4">
            <img
              src={post.author?.avatar || '/default-avatar.png'}
              alt={post.author?.username || 'User'}
              className="w-14 h-14 rounded-full object-cover flex-shrink-0"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Link
                  to={`/user/${post.author?._id}`}
                  className="text-lg font-bold text-gray-900 hover:underline"
                >
                  {post.author?.username || 'Unknown'}
                </Link>
              </div>
              <span className="text-gray-500 text-sm">
                {new Date(post.createdAt).toLocaleString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>
          </div>

          <p className="text-gray-900 text-lg mb-4 whitespace-pre-wrap">{post.content}</p>

          {/* Media */}
          {post.imageUrl && (
            <img 
              src={post.imageUrl} 
              alt="Post media" 
              className="w-full rounded-xl mb-4"
            />
          )}

          {/* Actions */}
          <div className="flex items-center gap-6 pt-4 border-t border-gray-200">
            <button
              onClick={toggleLike}
              className={`flex items-center gap-2 transition-colors ${
                userLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
              }`}
            >
              <Heart 
                size={22} 
                className={userLiked ? 'fill-red-500' : ''}
              />
              <span className="font-medium">{post.likes?.length || 0}</span>
            </button>
            <div className="flex items-center gap-2 text-gray-500">
              <MessageCircle size={22} />
              <span className="font-medium">{comments.length}</span>
            </div>
          </div>

          {/* Owner Notice */}
          {isOwner(post.author?._id) && (
            <div className="mt-4 flex items-start gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <AlertCircle size={18} className="text-yellow-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-yellow-800">
                Editing Lace posts is not supported yet.
              </p>
            </div>
          )}
        </article>

        {/* Comments Section */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            Comments ({comments.length})
          </h3>

          {/* Comment Form */}
          <form onSubmit={handleComment} className="mb-6">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a comment..."
              rows={3}
              className="w-full p-4 border border-gray-300 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent mb-3"
            />
            <div className="flex justify-end">
              <button 
                type="submit" 
                disabled={!newComment.trim() || loading}
                className="px-6 py-2 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 disabled:from-gray-300 disabled:to-gray-400 text-white font-semibold rounded-full transition-all disabled:cursor-not-allowed"
              >
                {loading ? 'Posting...' : 'Post Comment'}
              </button>
            </div>
          </form>

          {/* Comments List */}
          {comments.length === 0 ? (
            <div className="text-center py-8">
              <MessageCircle size={48} className="text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No comments yet. Be the first to comment!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {comments.map(comment => (
                <div 
                  key={comment._id} 
                  className="pb-4 border-b border-gray-100 last:border-0"
                >
                  <div className="flex gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-teal-400 to-orange-400 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                      {comment.author?.username?.charAt(0).toUpperCase() || 'A'}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-gray-900">
                          {comment.author?.username || 'Anonymous'}
                        </span>
                        <span className="text-gray-500 text-sm">
                          {new Date(comment.createdAt).toLocaleString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      <p className="text-gray-700">{comment.content}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}