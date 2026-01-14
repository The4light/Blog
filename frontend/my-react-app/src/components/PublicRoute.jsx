// src/components/PublicRoute.jsx
import { Navigate } from 'react-router-dom';

export default function PublicRoute({ children }) {
  const token = localStorage.getItem('token');
  if (token) {
    // Already logged in → go home
    return <Navigate to="/" replace />;
  }
  return children;
}