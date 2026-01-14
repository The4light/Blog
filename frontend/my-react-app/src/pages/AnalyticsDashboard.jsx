// src/pages/AnalyticsDashboard.jsx
import React, { useEffect, useState } from 'react';
import API from '../api/axios';

// ✅ CHART.JS V4+ REGISTRATION
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function AnalyticsDashboard() {
  const [overview, setOverview] = useState(null);
  const [growthData, setGrowthData] = useState([]);
  const [topPosts, setTopPosts] = useState({ topLiked: [], topViewed: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [overviewRes, growthRes, topPostsRes] = await Promise.all([
          API.get('/analytics/overview'),
          API.get('/analytics/subscribers-growth'),
          API.get('/analytics/top-posts')
        ]);
        setOverview(overviewRes.data);
        setGrowthData(growthRes.data);
        setTopPosts(topPostsRes.data);
        setError(null);
      } catch (err) {
        console.error('Failed to load analytics', err);
        setError('Failed to load analytics data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) return <p style={{ padding: '40px', textAlign: 'center' }}>Loading analytics...</p>;
  if (error) return <p style={{ padding: '40px', color: 'red', textAlign: 'center' }}>{error}</p>;
  if (!overview) return <p>No data available.</p>;

  const chartData = {
    labels: growthData.map(d => d.date),
    datasets: [{
      label: 'Subscribers',
      data: growthData.map(d => d.count),
      borderColor: '#2563eb',
      backgroundColor: 'rgba(37, 99, 235, 0.1)',
      tension: 0.4,
      fill: true
    }]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Subscriber Growth (Last 30 Days)' }
    },
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true, grid: { color: 'rgba(0, 0, 0, 0.05)' } }
    }
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '20px' }}>
      <h1 style={{ marginBottom: '32px', fontSize: '2rem', color: '#1e293b' }}>📊 Creator Analytics</h1>
      
      {/* Metrics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <Metric title="Total Posts" value={overview.totalPosts} color="#2563eb" />
        <Metric title="Subscribers" value={overview.totalSubscribers} color="#059669" />
        <Metric title="Total Likes" value={overview.totalLikes} color="#dc2626" />
        <Metric title="Total Views" value={overview.totalViews} color="#7c3aed" />
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '32px', marginBottom: '32px' }}>
        <div style={{ background: 'white', padding: '24px', borderRadius: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
          <Line data={chartData} options={chartOptions} />
        </div>
      </div>

      {/* Top Posts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
        <div style={{ background: 'white', padding: '24px', borderRadius: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
          <h3 style={{ marginBottom: '16px' }}>🔥 Most Liked Posts</h3>
          {topPosts.topLiked.length === 0 ? (
            <p>No liked posts yet.</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {topPosts.topLiked.map((post, i) => (
                <li key={i} style={{ padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ fontWeight: 600, marginBottom: '4px' }}>
                    {post.title || post.content?.substring(0, 50) + '...'}
                  </div>
                  <div style={{ display: 'flex', gap: '16px', color: '#64748b', fontSize: '0.875rem' }}>
                    <span>❤️ {(post.likes?.length || 0)}</span>
                    <span>👁️ {post.views || 0}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div style={{ background: 'white', padding: '24px', borderRadius: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
          <h3 style={{ marginBottom: '16px' }}>👁️ Most Viewed Posts</h3>
          {topPosts.topViewed.length === 0 ? (
            <p>No views yet.</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {topPosts.topViewed.map((post, i) => (
                <li key={i} style={{ padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ fontWeight: 600, marginBottom: '4px' }}>
                    {post.title || post.content?.substring(0, 50) + '...'}
                  </div>
                  <div style={{ display: 'flex', gap: '16px', color: '#64748b', fontSize: '0.875rem' }}>
                    <span>❤️ {(post.likes?.length || 0)}</span>
                    <span>👁️ {post.views || 0}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function Metric({ title, value, color }) {
  return (
    <div style={{ 
      background: 'white', 
      padding: '24px', 
      borderRadius: '16px', 
      textAlign: 'center',
      boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
    }}>
      <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color }}>{value}</div>
      <div style={{ color: '#475569', marginTop: '8px', fontSize: '1.1rem' }}>{title}</div>
    </div>
  );
}