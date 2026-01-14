import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, MessageCircle, Image, Video, Music, Link2, X } from 'lucide-react';
import API from '../api/axios';
import { uploadToCloudinary } from '../utils/cloudinary';

export default function LaceFeed() {
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState('');
  const [mediaType, setMediaType] = useState(null);
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaFile, setMediaFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [commentModal, setCommentModal] = useState(null);
  const [commentContent, setCommentContent] = useState('');
  const [comments, setComments] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navigate = useNavigate();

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

  const fetchPosts = async () => {
    try {
      const res = await API.get('/lace');
      setPosts(res.data);
    } catch {
      console.error('Failed to load Lace feed');
    }
  };

  const fetchComments = async (postId) => {
    try {
      const res = await API.get(`/lace/${postId}/comments`);
      setComments(prev => ({ ...prev, [postId]: res.data }));
    } catch {
      console.error('Failed to load comments');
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
    fetchPosts();
  }, []);

  useEffect(() => {
    if (commentModal) {
      fetchComments(commentModal);
    }
  }, [commentModal]);

  const handlePost = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    setLoading(true);
    try {
      let finalMediaUrl = mediaUrl;

      if (mediaFile) {
        finalMediaUrl = await uploadToCloudinary(mediaFile);
      }

      await API.post('/lace', { 
        content: content.trim(),
        mediaType,
        mediaUrl: finalMediaUrl || ''
      });
      setContent('');
      setMediaType(null);
      setMediaUrl('');
      setMediaFile(null);
      setIsModalOpen(false);
      fetchPosts();
    } catch (err) {
      alert('Failed to post to Lace: ' + (err.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const toggleLike = async (postId) => {
    if (!currentUserId) {
      alert('Log in to like posts');
      return;
    }
    try {
      await API.post(`/lace/${postId}/like`);
      fetchPosts();
    } catch {
      alert('Like failed');
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentContent.trim() || !commentModal) return;

    try {
      const res = await API.post(`/lace/${commentModal}/comments`, {
        content: commentContent.trim()
      });

      setComments(prev => ({
        ...prev,
        [commentModal]: [...(prev[commentModal] || []), res.data.comment]
      }));
      setCommentContent('');
    } catch {
      alert('Failed to post comment');
    }
  };

  return (
    <div className={`min-h-screen bg-white transition-all duration-300 ${sidebarOpen ? '' : 'ml-0'}`}>
      <div className="max-w-2xl mx-auto px-6 py-6">
        {/* Post Creation Prompt */}
        <div
          onClick={() => currentUserId && setIsModalOpen(true)}
          className={`mb-6 p-4 border border-gray-200 rounded-xl transition-all ${
            currentUserId 
              ? 'bg-gray-50 hover:bg-gray-100 cursor-pointer' 
              : 'bg-gray-100 cursor-not-allowed'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-teal-400 to-orange-400 rounded-full flex-shrink-0"></div>
            <span className={`${currentUserId ? 'text-gray-500' : 'text-gray-400'}`}>
              {currentUserId ? "What's on your mind?" : "Log in to share a thought"}
            </span>
          </div>
        </div>

        {/* Posts Feed */}
        <div className="space-y-4">
          {posts.map(post => {
            const userLiked = post.likes?.some(id => id === currentUserId);
            return (
              <article
                key={post._id}
                onClick={() => navigate(`/lace/post/${post._id}`)}
                className="border border-gray-200 rounded-xl p-5 hover:bg-gray-50 transition-colors cursor-pointer"
              >
                <div className="flex gap-3">
                  <img
                    src={post.author?.avatar || '/default-avatar.png'}
                    alt={post.author?.username || 'User'}
                    className="w-12 h-12 rounded-full object-cover flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <Link
                        to={`/user/${post.author?._id}`}
                        className="font-semibold text-gray-900 hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {post.author?.username || 'Anonymous'}
                      </Link>
                      <span className="text-gray-500 text-sm">
                        {new Date(post.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                    
                    <p className="text-gray-900 mb-3 whitespace-pre-wrap">{post.content}</p>
                    
                    {/* Media */}
                    {post.mediaUrl && (
                      <div className="mb-3 rounded-lg overflow-hidden">
                        {post.mediaType === 'image' && (
                          <img 
                            src={post.mediaUrl} 
                            alt="Post media" 
                            className="w-full rounded-lg"
                            onClick={(e) => e.stopPropagation()}
                          />
                        )}
                        {post.mediaType === 'video' && (
                          <video 
                            src={post.mediaUrl} 
                            controls 
                            className="w-full rounded-lg"
                            onClick={(e) => e.stopPropagation()}
                          />
                        )}
                        {post.mediaType === 'audio' && (
                          <audio 
                            src={post.mediaUrl} 
                            controls 
                            className="w-full"
                            onClick={(e) => e.stopPropagation()}
                          />
                        )}
                        {post.mediaType === 'link' && (
                          <a 
                            href={post.mediaUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-teal-600 hover:text-teal-700 underline break-all"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {post.mediaUrl}
                          </a>
                        )}
                      </div>
                    )}
                    
                    {/* Actions */}
                    <div className="flex items-center gap-4 text-gray-500">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleLike(post._id);
                        }}
                        className="flex items-center gap-2 hover:text-red-500 transition-colors"
                      >
                        <Heart 
                          size={18} 
                          className={userLiked ? 'fill-red-500 text-red-500' : ''}
                        />
                        <span className="text-sm">{post.likes?.length || 0}</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setCommentModal(post._id);
                        }}
                        className="flex items-center gap-2 hover:text-teal-500 transition-colors"
                      >
                        <MessageCircle size={18} />
                        <span className="text-sm">Comment</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Create Post Modal */}
      {isModalOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-20 flex items-center justify-center z-50 p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div 
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h3 className="text-xl font-bold text-gray-900">Create a Lace Post</h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handlePost} className="p-6">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Share a quick thought..."
                maxLength={280}
                className="w-full min-h-[120px] p-4 border border-gray-300 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
              
              {/* Media Type Buttons */}
              <div className="mt-4 flex flex-wrap gap-2">
                <button 
                  type="button"
                  onClick={() => {
                    setMediaType('image');
                    setMediaUrl('');
                    setMediaFile(null);
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all ${
                    mediaType === 'image'
                      ? 'bg-teal-500 text-white border-teal-500'
                      : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                  }`}
                >
                  <Image size={18} />
                  Image
                </button>
                <button 
                  type="button"
                  onClick={() => {
                    setMediaType('video');
                    setMediaUrl('');
                    setMediaFile(null);
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all ${
                    mediaType === 'video'
                      ? 'bg-teal-500 text-white border-teal-500'
                      : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                  }`}
                >
                  <Video size={18} />
                  Video
                </button>
                <button 
                  type="button"
                  onClick={() => {
                    setMediaType('audio');
                    setMediaUrl('');
                    setMediaFile(null);
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all ${
                    mediaType === 'audio'
                      ? 'bg-teal-500 text-white border-teal-500'
                      : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                  }`}
                >
                  <Music size={18} />
                  Audio
                </button>
                <button 
                  type="button"
                  onClick={() => {
                    setMediaType('link');
                    setMediaUrl('');
                    setMediaFile(null);
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all ${
                    mediaType === 'link'
                      ? 'bg-teal-500 text-white border-teal-500'
                      : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                  }`}
                >
                  <Link2 size={18} />
                  Link
                </button>
              </div>

              {/* Media Input */}
              {mediaType === 'link' ? (
                <input
                  type="text"
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  placeholder="Enter link URL"
                  className="w-full mt-4 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                />
              ) : mediaType ? (
                <input
                  type="file"
                  accept={
                    mediaType === 'image' ? 'image/*' :
                    mediaType === 'video' ? 'video/*' :
                    'audio/*'
                  }
                  onChange={(e) => {
                    const file = e.target.files[0];
                    setMediaFile(file);
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = () => setMediaUrl(reader.result);
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="mt-4 text-sm text-gray-600"
                />
              ) : null}

              <div className="flex items-center justify-between mt-6">
                <span className="text-sm text-gray-500">{280 - content.length} characters</span>
                <button 
                  type="submit" 
                  disabled={!content.trim() || loading}
                  className="px-6 py-2 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 disabled:from-gray-300 disabled:to-gray-400 text-white font-semibold rounded-full transition-all disabled:cursor-not-allowed"
                >
                  {loading ? 'Posting...' : 'Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Comment Modal */}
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
                          {new Date(comment.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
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