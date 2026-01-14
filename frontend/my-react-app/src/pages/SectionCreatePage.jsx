import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Layers } from 'lucide-react';
import API from '../api/axios';

export default function SectionCreatePage() {
  const [form, setForm] = useState({ name: '', description: '' });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const handleSidebarToggle = () => {
      setSidebarOpen(window.sidebarOpen);
    };
    
    window.addEventListener('sidebarToggle', handleSidebarToggle);
    setSidebarOpen(window.sidebarOpen !== false);
    
    return () => window.removeEventListener('sidebarToggle', handleSidebarToggle);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/sections', form);
      navigate('/sections');
    } catch (err) {
      console.error('Error creating section:', err);
      alert(err.response?.data?.message || 'Failed to create section');
    }
  };

  return (
    <div className={`min-h-screen bg-gray-50 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`}>
      <div className="max-w-3xl mx-auto px-6 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/sections')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft size={20} />
          <span className="font-medium">Back to Sections</span>
        </button>

        {/* Form Card */}
        <div className="bg-white border border-gray-200 rounded-2xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-teal-600 rounded-lg flex items-center justify-center">
              <Layers size={24} className="text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Create New Section</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Section Name *
              </label>
              <input
                type="text"
                placeholder="e.g., Web Development, Design Tips, Career Advice"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Description (optional)
              </label>
              <textarea
                placeholder="Describe what this section is about..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
            </div>

            <div className="flex items-center gap-3 pt-4">
              <button
                type="submit"
                className="flex-1 px-6 py-3 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-semibold rounded-lg transition-all"
              >
                Create Section
              </button>
              <button
                type="button"
                onClick={() => navigate('/sections')}
                className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg transition-all"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}