// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import PostsPage from './pages/PostsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import SinglePost from './pages/SinglePost';
import SectionsPage from './pages/SectionsPage';
import SectionDetailPage from './pages/SectionDetailPage';
import SectionCreatePage from './pages/SectionCreatePage';
import SectionEditPage from './pages/SectionEditPage';
import LaceFeed from './pages/LaceFeed';
import LacePostDetail from './pages/LacePostDetail';
import UserProfile from './pages/UserProfile';
import EditProfile from './pages/EditProfile';
import PublicRoute from './components/PublicRoute';
import ProtectedRoute from './components/ProtectedRoute';
import SearchPage from './pages/SearchPage';
import NotificationsPage from './pages/NotificationsPage';
import DraftsPage from './pages/DraftsPage';
import EditDraftPage from './pages/EditDraftPage';
import AnalyticsDashboard from './pages/AnalyticsDashboard';

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Layout><Home /></Layout>} />
        <Route path="/post/:id" element={<Layout><SinglePost /></Layout>} />
        <Route path="/user/:username" element={<Layout><UserProfile /></Layout>} />
        <Route path="/lace" element={<Layout><LaceFeed /></Layout>} />
        <Route path="/lace/post/:id" element={<Layout><LacePostDetail /></Layout>} />
        <Route path="/sections" element={<Layout><SectionsPage /></Layout>} />
        <Route path="/sections/create" element={<Layout><SectionCreatePage /></Layout>} />
        <Route path="/sections/:slug" element={<Layout><SectionDetailPage /></Layout>} />
        <Route path="/sections/:slug/edit" element={<Layout><SectionEditPage /></Layout>} />
        <Route path="/search" element={<Layout><SearchPage /></Layout>} />

        {/* Auth routes */}
        <Route 
          path="/login" 
          element={
            <PublicRoute>
              <Layout><LoginPage /></Layout>
            </PublicRoute>
          } 
        />
        <Route 
          path="/register" 
          element={
            <PublicRoute>
              <Layout><RegisterPage /></Layout>
            </PublicRoute>
          } 
        />

        {/* Protected routes */}
        <Route 
          path="/posts" 
          element={
            <ProtectedRoute>
              <Layout><PostsPage /></Layout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/profile/edit" 
          element={
            <ProtectedRoute>
              <Layout><EditProfile /></Layout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/notifications" 
          element={
            <ProtectedRoute>
              <Layout><NotificationsPage /></Layout>
            </ProtectedRoute>
          } 
        />
        
          <Route 
            path="/drafts" 
            element={
              <ProtectedRoute>
                <Layout><DraftsPage /></Layout>
              </ProtectedRoute>
            } 
          />
          // In your Routes
      <Route 
        path="/posts/edit/:id" 
        element={
          <ProtectedRoute>
            <Layout><EditDraftPage /></Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
  path="/analytics" 
  element={
    <ProtectedRoute>
      <Layout><AnalyticsDashboard /></Layout>
    </ProtectedRoute>
  } 
/>
      </Routes>
    </Router>
  );
}