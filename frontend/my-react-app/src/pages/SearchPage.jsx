// src/pages/SearchPage.jsx
import React, { useEffect, useState, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import '../styles/search.css';

export default function SearchPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [trending, setTrending] = useState({ posts: [], lacePosts: [] });
  const [loading, setLoading] = useState(false);

  // 🔍 Debounced search
  const debouncedSearch = useCallback(
    debounce(async (term) => {
      if (term.trim().length < 2) {
        setResults(null);
        return;
      }
      setLoading(true);
      try {
        const res = await API.get(`/search?q=${encodeURIComponent(term)}`);
        setResults(res.data);
      } catch {
        setResults({ posts: [], lacePosts: [], sections: [] });
      } finally {
        setLoading(false);
      }
    }, 300),
    []
  );

  // 📈 Fetch trending when query is empty
  const fetchTrending = async () => {
    try {
      // Get top 3 liked blog posts
      const postsRes = await API.get('/posts');
      const sortedPosts = [...postsRes.data]
        .sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0))
        .slice(0, 3);

      // Get top 3 liked Lace posts
      const laceRes = await API.get('/lace');
      const sortedLace = [...laceRes.data]
        .sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0))
        .slice(0, 3);

      setTrending({ posts: sortedPosts, lacePosts: sortedLace });
    } catch (err) {
      console.error('Failed to load trending:', err);
    }
  };

  // Handle URL changes (e.g., /search?q=tech)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('q') || '';
    setQuery(q);
  }, [location.search]);

  // Real-time search as user types
  useEffect(() => {
    if (query) {
      debouncedSearch(query);
    } else {
      setResults(null);
      fetchTrending(); // show trending when empty
    }
  }, [query, debouncedSearch]);

  // Initial load: show trending
  useEffect(() => {
    if (!query) {
      fetchTrending();
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  return (
    <div className="search-page">
      <div className="search-container">
        <h1>Search</h1>
        <form onSubmit={handleSubmit} className="search-bar">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search posts, sections, and thoughts..."
            className="search-input"
            autoFocus
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="clear-btn"
            >
              ✕
            </button>
          )}
        </form>

        {loading && query && <p className="search-status">Searching...</p>}

        {/* Show results or trending */}
        {query ? (
          results && (
            <div className="search-results">
              {results.sections.length > 0 && (
                <section>
                  <h3>SectionsIn ({results.sections.length})</h3>
                  {results.sections.map(section => (
                    <ResultCard 
                      key={section._id} 
                      type="section"
                      data={section}
                      onClick={() => navigate(`/sections/${section.slug}`)}
                    />
                  ))}
                </section>
              )}

              {results.posts.length > 0 && (
                <section>
                  <h3>Posts ({results.posts.length})</h3>
                  {results.posts.map(post => (
                    <ResultCard 
                      key={post._id} 
                      type="post"
                      data={post}
                      onClick={() => navigate(`/post/${post._id}`)}
                    />
                  ))}
                </section>
              )}

              {results.lacePosts.length > 0 && (
                <section>
                  <h3>Lace ({results.lacePosts.length})</h3>
                  {results.lacePosts.map(post => (
                    <ResultCard 
                      key={post._id} 
                      type="lace"
                      data={post}
                      onClick={() => navigate(`/lace/post/${post._id}`)}
                    />
                  ))}
                </section>
              )}

              {results.posts.length === 0 && 
               results.lacePosts.length === 0 && 
               results.sections.length === 0 && (
                <p>No results for "{query}".</p>
              )}
            </div>
          )
        ) : (
          <div className="trending-section">
            <h2>Trending Now</h2>
            
            <section>
              <h3>Popular Posts</h3>
              {trending.posts.map(post => (
                <ResultCard 
                  key={post._id} 
                  type="post"
                  data={post}
                  onClick={() => navigate(`/post/${post._id}`)}
                />
              ))}
            </section>

            <section>
              <h3>Hot in Lace</h3>
              {trending.lacePosts.map(post => (
                <ResultCard 
                  key={post._id} 
                  type="lace"
                  data={post}
                  onClick={() => navigate(`/lace/post/${post._id}`)}
                />
              ))}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

// 🧩 Reusable result card
function ResultCard({ type, data, onClick }) {
  if (type === 'section') {
    return (
      <div className="result-card" onClick={onClick}>
        <h4>{data.name}</h4>
        <p>{data.description}</p>
      </div>
    );
  }

  if (type === 'post') {
    return (
      <div className="result-card" onClick={onClick}>
        <h4>{data.title}</h4>
        <p>{data.content.replace(/<[^>]*>/g, '').substring(0, 120)}...</p>
        <small>By {data.author?.username} • {data.likes?.length || 0} likes</small>
      </div>
    );
  }

  if (type === 'lace') {
    return (
      <div className="result-card" onClick={onClick}>
        <p>{data.content.substring(0, 140)}...</p>
        <small>By {data.author?.username} • Lace • {data.likes?.length || 0} likes</small>
      </div>
    );
  }

  return null;
}

// 🔧 Simple debounce utility
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}