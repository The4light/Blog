import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, MessageCircle, Share2, Bookmark, X } from 'lucide-react';
import API from '../api/axios';

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [commentModal, setCommentModal] = useState(null); // ✅ Track which post is open
  const [commentContent, setCommentContent] = useState('');
  const [comments, setComments] = useState({}); // ✅ Store comments per post
  const navigate = useNavigate();

  const isUserLoggedIn = () => {
    const token = localStorage.getItem('token');
    if (!token) return false;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  };

  const userLoggedIn = isUserLoggedIn();

  const getCurrentUserId = () => {
    const token = localStorage.getItem('token');
    if (!token) return null;
    try {
      return JSON.parse(atob(token.split('.')[1])).id;
    } catch {
      return null;
    }
  };

  // ✅ Fetch comments for a post
  const fetchComments = async (postId) => {
    try {
      const res = await API.get(`/comments/${postId}`);
      setComments(prev => ({ ...prev, [postId]: res.data }));
    } catch (err) {
      console.error('Failed to load comments:', err);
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
    API.get('/posts')
      .then((res) => setPosts(res.data))
      .catch((err) => console.error('Error fetching posts:', err));
  }, []);

  // ✅ Load comments when modal opens
  useEffect(() => {
    if (commentModal) {
      fetchComments(commentModal);
    }
  }, [commentModal]);

  const stripHtml = (html) => {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  };

  const toggleLike = async (postId, e) => {
    e.stopPropagation();
    if (!userLoggedIn) {
      navigate('/login');
      return;
    }
    try {
      await API.post(`/posts/${postId}/like`);
      API.get('/posts').then(res => setPosts(res.data));
    } catch (err) {
      console.error('Like failed:', err);
    }
  };

  // ✅ Post a new comment
  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentContent.trim() || !commentModal) return;

    try {
      const res = await API.post(`/comments/${commentModal}`, {
        content: commentContent.trim()
      });

      // ✅ Optimistically update comments list
      setComments(prev => ({
        ...prev,
        [commentModal]: [...(prev[commentModal] || []), res.data.comment]
      }));
      setCommentContent('');
    } catch (err) {
      alert('Failed to post comment. Are you logged in?', err);
    }
  };

  return (
    <div className={`min-h-screen bg-white transition-all duration-300 ${sidebarOpen ? '' : 'ml-0'}`}>
      {/* Top Header */}
      {!userLoggedIn && (
        <div className={`fixed top-0 right-0 bg-white border-b border-gray-200 z-30 transition-all duration-300 ${sidebarOpen ? 'left-64' : 'left-0'}`}>
          <div className="px-8 py-4 flex items-center justify-between">
            <div className="text-sm text-gray-600">Join the community</div>
            <div className="flex items-center gap-3">
              <button onClick={() => navigate('/login')} className="px-4 py-2 text-teal-600 hover:text-teal-700 font-medium">
                Login
              </button>
              <button onClick={() => navigate('/register')} className="px-6 py-2 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-semibold rounded-full transition-all">
                Sign up
              </button>
            </div>
          </div>
        </div>
      )}

      <div className={`${!userLoggedIn ? 'pt-16' : ''}`}>
        {/* Post Creation Prompt */}
        {userLoggedIn && (
          <div className="border-b border-gray-200 p-6">
            <div onClick={() => navigate('/posts')} className="flex items-center gap-3 cursor-pointer group max-w-3xl mx-auto">
              <div className="w-12 h-12 bg-gradient-to-br from-teal-400 via-orange-400 to-yellow-400 rounded-full flex-shrink-0"></div>
              <div className="flex-1 px-4 py-3 bg-gray-50 group-hover:bg-gray-100 rounded-full transition-colors">
                <span className="text-gray-500">What's on your mind?</span>
              </div>
            </div>
          </div>
        )}

        {/* Filter Tabs */}
        <div className="border-b border-gray-200 sticky top-0 bg-white z-20">
          <div className="flex items-center gap-6 px-6 py-4 max-w-3xl mx-auto">
            <button className="text-gray-900 font-semibold pb-1 border-b-2 border-gray-900">For you</button>
            <button className="text-gray-500 hover:text-gray-700 font-medium">Following</button>
            <button className="text-gray-500 hover:text-gray-700 font-medium">Latest</button>
          </div>
        </div>

        {/* Posts Feed */}
        <div className="max-w-3xl mx-auto">
          {posts.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-6xl mb-4">📝</div>
              <p className="text-gray-500 text-lg">No posts yet. Be the first to write!</p>
              {userLoggedIn && (
                <button
                  onClick={() => navigate('/posts')}
                  className="mt-6 px-6 py-3 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-semibold rounded-lg transition-all"
                >
                  Create Your First Post
                </button>
              )}
            </div>
          ) : (
            posts.map((post) => (
              <article
                key={post._id}
                className="border-b border-gray-200 p-6 hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => navigate(`/post/${post._id}`)}
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-teal-400 to-orange-400 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                    {post.author?.username?.charAt(0).toUpperCase() || 'A'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900 hover:underline">
                        {post.author?.username || 'Anonymous'}
                      </span>
                      <span className="text-gray-500 text-sm">
                        {new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  </div>
                </div>

                <h2 className="text-xl font-bold text-gray-900 mb-2 hover:text-teal-600 transition-colors">
                  {post.title}
                </h2>
                
                <p className="text-gray-700 leading-relaxed mb-4 line-clamp-3">
                  {stripHtml(post.content).slice(0, 200)}...
                </p>

                <div className="flex items-center gap-6 text-gray-500">
                  <button 
                    className="flex items-center gap-2 hover:text-red-500 transition-colors"
                    onClick={(e) => toggleLike(post._id, e)}
                  >
                    <Heart 
                      size={18} 
                      fill={post.likes?.some(id => id === getCurrentUserId()) ? 'currentColor' : 'none'}                     
                    />
                    <span className="text-sm">{post.likes?.length || 0}</span>
                  </button>
                  <button 
                    className="flex items-center gap-2 hover:text-teal-500 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (userLoggedIn) {
                        setCommentModal(post._id);
                      } else {
                        navigate('/login');
                      }
                    }}
                  >
                    <MessageCircle size={18} />
                    <span className="text-sm">{post.commentCount || 0}</span>
                  </button>
                  <button className="flex items-center gap-2 hover:text-orange-500 transition-colors" onClick={(e) => e.stopPropagation()}>
                    <Share2 size={18} />
                  </button>
                  <button className="ml-auto hover:text-yellow-600 transition-colors" onClick={(e) => e.stopPropagation()}>
                    <Bookmark size={18} />
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </div>

      {/* ✅ COMMENT MODAL — identical to LaceFeed */}
      {commentModal && (
        <div
          className="fixed inset-0 bg-white/30 backdrop-blur-md flex items-center justify-center z-50 p-4"
          onClick={() => {
            setCommentModal(null);
            setCommentContent('');
          }}
        >
          <div 
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900">Comments</h3>
              <button
                onClick={() => {
                  setCommentModal(null);
                  setCommentContent('');
                }}
                className="p-1 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {(comments[commentModal] || []).length === 0 ? (
                <p className="text-center text-gray-500 py-8">No comments yet. Be the first!</p>
              ) : (
                <div className="space-y-4">
                  {(comments[commentModal] || []).map(comment => (
                    <div key={comment._id} className="pb-4 border-b border-gray-100 last:border-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold text-gray-900">
                          {comment.author?.username || 'Anonymous'}
                        </span>
                        <span className="text-gray-500 text-sm">
                          {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-gray-700">{comment.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <form onSubmit={handleCommentSubmit} className="border-t border-gray-200 p-4 flex gap-3">
              <input
                type="text"
                value={commentContent}
                onChange={(e) => setCommentContent(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
              <button
                type="submit"
                disabled={!commentContent.trim()}
                className="px-6 py-2 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 disabled:from-gray-300 disabled:to-gray-400 text-white font-semibold rounded-full transition-all disabled:cursor-not-allowed"
              >
                Post
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}