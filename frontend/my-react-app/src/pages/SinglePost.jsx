import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Heart, MessageCircle, Edit, Trash2, Send } from 'lucide-react';
import API from '../api/axios';
import { isOwner } from '../utils/user';

export default function SinglePost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const getCurrentUserId = () => {
    const token = localStorage.getItem('token');
    if (!token) return null;
    try {
      return JSON.parse(atob(token.split('.')[1])).id;
    } catch {
      return null;
    }
  };

  const fetchData = async () => {
    try {
      const postRes = await API.get(`/posts/${id}`);
      const commentRes = await API.get(`/comments/${id}`);
      setPost(postRes.data);
      setComments(commentRes.data);
    } catch (err) {
      console.error('Error fetching post:', err);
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
    API.post(`/posts/${id}/view`);
  }, [id]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setLoading(true);
    try {
      await API.post(`/comments/${id}`, { content: newComment });
      setNewComment('');
      fetchData();
    } catch (err) {
      console.error('Error posting comment:', err);
      alert('Failed to post comment. Are you logged in?');
    } finally {
      setLoading(false);
    }
  };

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

  const currentUserId = getCurrentUserId();
  const userLiked = post.likes?.some(uid => uid === currentUserId);

  return (
    <div className={`min-h-screen bg-gray-50 transition-all duration-300 ${sidebarOpen ? '' : 'ml-0'}`}>
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Post Card */}
        <article className="bg-white border border-gray-200 rounded-2xl p-8 mb-6">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">{post.title}</h1>
          
          <div className="flex items-center gap-2 mb-6 pb-6 border-b border-gray-200">
            <span className="text-gray-600">by</span>
            <Link
              to={`/user/${post.author?._id}`}
              className="font-semibold text-teal-600 hover:underline"
            >
              {post.author?.username || 'Unknown'}
            </Link>
          </div>

          <div
            className="prose prose-lg max-w-none mb-8"
            dangerouslySetInnerHTML={{ __html: post.content }}
            style={{
              color: '#374151',
              lineHeight: '1.75'
            }}
          />

          <div className="flex items-center gap-6 pt-6 border-t border-gray-200">
            <button
              onClick={() => {
                API.post(`/posts/${id}/like`).then(fetchData);
              }}
              className={`flex items-center gap-2 transition-colors ${
                userLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
              }`}
            >
              <Heart size={22} className={userLiked ? 'fill-red-500' : ''} />
              <span className="font-medium">{post.likes?.length || 0} likes</span>
            </button>

            <div className="flex items-center gap-2 text-gray-500">
              <MessageCircle size={22} />
              <span className="font-medium">{comments.length} comments</span>
            </div>
          </div>

          {isOwner(post.author?._id) && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <button
                onClick={() => navigate(`/posts/edit/${post._id}`)}
                className="flex items-center gap-2 px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white font-medium rounded-lg transition-colors"
              >
                <Edit size={18} />
                Edit Post
              </button>
            </div>
          )}
        </article>

        {/* Comments Section */}
        <div className="bg-white border border-gray-200 rounded-2xl p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">
            Comments ({comments.length})
          </h3>

          {getCurrentUserId() ? (
            <form onSubmit={handleCommentSubmit} className="mb-8">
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
                  disabled={loading || !newComment.trim()}
                  className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 disabled:from-gray-300 disabled:to-gray-400 text-white font-semibold rounded-full transition-all disabled:cursor-not-allowed"
                >
                  <Send size={18} />
                  {loading ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </form>
          ) : (
            <div className="mb-8 p-4 bg-gray-50 border border-gray-200 rounded-lg text-center">
              <p className="text-gray-600">
                <a href="/login" className="text-teal-600 hover:underline font-medium">
                  Log in
                </a>{' '}
                to comment.
              </p>
            </div>
          )}

          {comments.length === 0 ? (
            <div className="text-center py-8">
              <MessageCircle size={48} className="text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No comments yet. Be the first to comment!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {comments.map(comment => (
                <div
                  key={comment._id}
                  className="pb-6 border-b border-gray-100 last:border-0"
                >
                  <div className="flex gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-teal-400 to-orange-400 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                      {comment.author?.username?.charAt(0).toUpperCase() || 'A'}
                    </div>
                    <div className="flex-1">
                      <div className="mb-2">
                        <Link
                          to={`/user/${comment.author?._id}`}
                          className="font-semibold text-gray-900 hover:underline"
                        >
                          {comment.author?.username || 'Anonymous'}
                        </Link>
                        <span className="text-gray-500 text-sm ml-2">
                          {new Date(comment.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </span>
                      </div>
                      <p className="text-gray-700 mb-2">{comment.content}</p>
                      
                      {isOwner(comment.author?._id) && (
                        <div className="flex items-center gap-2 mt-3">
                          <button className="text-sm text-teal-600 hover:underline font-medium">
                            Edit
                          </button>
                          <button className="text-sm text-red-600 hover:underline font-medium">
                            Delete
                          </button>
                        </div>
                      )}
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