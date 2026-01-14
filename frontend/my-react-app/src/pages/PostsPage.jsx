// src/pages/PostsPage.jsx
import React, { useState, useEffect, useRef } from 'react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { X, Check, Clock, Send } from 'lucide-react';
import API from '../api/axios';
import { uploadToCloudinary } from '../utils/cloudinary';

export default function PostsPage() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState('published');
  // ✅ Initialize as undefined (not empty string)
  const [scheduledAt, setScheduledAt] = useState(undefined);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const quillRef = useRef();

  useEffect(() => {
    if (quillRef.current) {
      const quill = quillRef.current.getEditor();
      quill.getModule('toolbar').addHandler('image', async () => {
        const input = document.createElement('input');
        input.setAttribute('type', 'file');
        input.setAttribute('accept', 'image/*');
        input.click();

        input.onchange = async () => {
          const file = input.files[0];
          if (file) {
            try {
              const url = await uploadToCloudinary(file);
              const range = quill.getSelection();
              quill.insertEmbed(range.index, 'image', url);
            } catch (err) {
              console.error('Image upload error:', err);
              alert('Image upload failed. Please try again.');
            }
          }
        };
      });
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setMessage('Title and content are required.');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      await API.post('/posts', {
        title,
        content,
        status,
        // ✅ Only send scheduledAt if defined and status is draft
        ...(status === 'draft' && scheduledAt && { scheduledAt })
      });

      const successMsg = status === 'draft' 
        ? 'Draft saved successfully!' 
        : 'Post published successfully!';

      setMessage(successMsg);
      
      if (status === 'published') {
        setTimeout(() => {
          window.location.href = '/';
        }, 1500);
      }
    } catch (error) {
      console.error('Post save error:', error);
      setMessage('Failed to save post. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => window.history.back()}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
            <h1 className="text-xl font-bold text-gray-900">
              {status === 'draft' ? 'Create Draft' : 'Create New Post'}
            </h1>
          </div>
          
          <button
            onClick={handleSubmit}
            disabled={loading || !title.trim() || !content.trim()}
            className="px-6 py-2 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 disabled:from-gray-300 disabled:to-gray-400 text-white font-semibold rounded-full flex items-center gap-2 transition-all disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Saving...</span>
              </>
            ) : status === 'draft' ? (
              <>
                <Clock size={18} />
                <span>Save Draft</span>
              </>
            ) : (
              <>
                <Send size={18} />
                <span>Publish</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title Input */}
          <div>
            <input
              type="text"
              placeholder="Post title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-4xl font-bold text-gray-900 placeholder-gray-300 outline-none border-none focus:ring-0 bg-transparent"
              required
            />
          </div>

          {/* Rich Text Editor */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <style>{`
              .ql-container {
                min-height: 400px;
                font-size: 16px;
              }
              .ql-editor {
                min-height: 400px;
              }
              .ql-editor.ql-blank::before {
                color: #9ca3af;
                font-style: normal;
              }
              .ql-toolbar {
                background: #f9fafb;
                border: none !important;
                border-bottom: 1px solid #e5e7eb !important;
              }
              .ql-container {
                border: none !important;
              }
              .ql-toolbar .ql-stroke {
                stroke: #4b5563;
              }
              .ql-toolbar .ql-fill {
                fill: #4b5563;
              }
              .ql-toolbar button:hover .ql-stroke {
                stroke: #008080;
              }
              .ql-toolbar button:hover .ql-fill {
                fill: #008080;
              }
              .ql-toolbar button.ql-active .ql-stroke {
                stroke: #008080;
              }
              .ql-toolbar button.ql-active .ql-fill {
                fill: #008080;
              }
            `}</style>
            <ReactQuill
              ref={quillRef}
              theme="snow"
              value={content}
              onChange={setContent}
              placeholder="Tell your story..."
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

          {/* Publishing Options */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Publishing Options</h3>
            
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="radio"
                  name="status"
                  checked={status === 'published'}
                  onChange={() => setStatus('published')}
                  className="w-4 h-4 text-teal-600 focus:ring-teal-500"
                />
                <div className="flex-1">
                  <div className="font-medium text-gray-900 group-hover:text-teal-600 transition-colors">
                    Publish immediately
                  </div>
                  <div className="text-sm text-gray-500">
                    Make your post live right away
                  </div>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="radio"
                  name="status"
                  checked={status === 'draft'}
                  onChange={() => setStatus('draft')}
                  className="w-4 h-4 text-teal-600 focus:ring-teal-500"
                />
                <div className="flex-1">
                  <div className="font-medium text-gray-900 group-hover:text-teal-600 transition-colors">
                    Save as draft
                  </div>
                  <div className="text-sm text-gray-500">
                    Continue working on this later
                  </div>
                </div>
              </label>

              {status === 'draft' && (
                <div className="ml-7 mt-4 p-4 bg-gray-50 rounded-lg">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Schedule for later (optional)
                  </label>
                  {/* ✅ Fixed: value is always a string, onChange sets to undefined when empty */}
                  <input
                    type="datetime-local"
                    value={scheduledAt || ''}
                    onChange={(e) => setScheduledAt(e.target.value || undefined)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Success/Error Message */}
          {message && (
            <div className={`flex items-center gap-2 p-4 rounded-lg ${
              message.includes('success') 
                ? 'bg-green-50 text-green-800 border border-green-200' 
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}>
              {message.includes('success') ? (
                <Check size={20} />
              ) : (
                <X size={20} />
              )}
              <span className="font-medium">{message}</span>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}