import React from 'react';

export default function Spinner({ fullscreen }) {
  const style = fullscreen
    ? {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: 'var(--bg)',
      }
    : { display: 'flex', justifyContent: 'center', padding: '2rem' };

  return (
    <div style={style}>
      <div style={{
        width: 40,
        height: 40,
        border: '3px solid var(--border)',
        borderTop: '3px solid var(--primary)',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
