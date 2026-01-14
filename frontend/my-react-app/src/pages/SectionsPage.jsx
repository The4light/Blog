import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ChevronRight } from 'lucide-react';
import API from '../api/axios';

export default function SectionsPage() {
  const [sections, setSections] = useState([]);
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

  useEffect(() => {
    API.get('/sections')
      .then(res => setSections(res.data))
      .catch(err => console.error('Error fetching sections:', err));
  }, []);

  return (
    <div className={`min-h-screen bg-white transition-all duration-300 ${sidebarOpen ? '' : 'ml-0'}`}>
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white">
        <div className={`mx-auto px-6 py-20 transition-all duration-300 ${sidebarOpen ? 'max-w-4xl' : 'max-w-6xl'}`}>
          <h1 className="text-5xl font-bold mb-4">Explore Communities</h1>
          <p className="text-xl text-gray-300 mb-8">
            Join discussions, share knowledge, and connect with people who share your interests
          </p>
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/sections/create')}
              className="flex items-center gap-2 px-6 py-3 bg-white text-gray-900 hover:bg-gray-100 font-semibold rounded-full transition-all shadow-lg"
            >
              <Plus size={20} />
              Create New Section
            </button>
            <button className="px-6 py-3 border-2 border-white text-white hover:bg-white hover:text-gray-900 font-semibold rounded-full transition-all">
              Browse All
            </button>
          </div>
        </div>
      </div>

      {/* Sections List */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">All Sections</h2>
          <p className="text-gray-600">Click on any section to explore posts and discussions</p>
        </div>

        <div className="space-y-3">
          {sections.map((section) => (
            <div
              key={section._id}
              onClick={() => navigate(`/sections/${section.slug}`)}
              className="group flex items-center justify-between p-5 bg-white border border-gray-200 hover:border-teal-400 rounded-xl cursor-pointer transition-all hover:shadow-md"
            >
              <div className="flex items-center gap-4 flex-1">
                <div className="w-12 h-12 bg-gradient-to-br from-teal-400 to-orange-400 rounded-lg flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                  {section.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold text-gray-900 group-hover:text-teal-600 transition-colors mb-1">
                    {section.name}
                  </h3>
                  <p className="text-sm text-gray-600 truncate">
                    {section.description || 'No description available'}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-xs text-gray-500">Created by</p>
                  <p className="text-sm font-medium text-gray-700">
                    {section.createdBy?.username || 'Anonymous'}
                  </p>
                </div>
                <ChevronRight size={20} className="text-gray-400 group-hover:text-teal-600 transition-colors" />
              </div>
            </div>
          ))}
        </div>

        {sections.length === 0 && (
          <div className="text-center py-16 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-300">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No sections yet</h3>
            <p className="text-gray-600 mb-6">Be the first to create a community section!</p>
            <button
              onClick={() => navigate('/sections/create')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-semibold rounded-full transition-all"
            >
              <Plus size={20} />
              Create First Section
            </button>
          </div>
        )}
      </div>
    </div>
  );
}