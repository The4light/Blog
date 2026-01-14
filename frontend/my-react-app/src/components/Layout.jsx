// src/components/Layout.jsx
import React from 'react';
import Sidebar from './Sidebar';

export default function Layout({ children }) {
  return (
    <>
      <Sidebar />
      <div style={{ marginLeft: '260px', padding: '20px' }}>
        {children}
      </div>
    </>
  );
}