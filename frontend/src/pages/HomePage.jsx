import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../hooks/useApi';

export default function HomePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    // Check if this student already submitted
    api.get('/api/test/result')
      .then(() => setAlreadySubmitted(true))
      .catch((err) => {
        if (err.response?.status === 404) setAlreadySubmitted(false);
      })
      .finally(() => setChecking(false));
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const sections = [
    { label: '5 Questions', sub: 'Basic JavaScript', icon: '📘', color: '#6c63ff' },
    { label: '10 Questions', sub: 'DOM Manipulation', icon: '🌐', color: '#22c55e' },
    { label: '10 Questions', sub: 'Async JS & Promises', icon: '⚡', color: '#f59e0b' },
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Navbar */}
      <nav style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '1rem 2rem',
        borderBottom: '1px solid var(--border)',
        background: 'var(--surface)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '1.5rem' }}>⚡</span>
          <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>JS Test Platform</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {user?.avatar && (
            <img src={user.avatar} alt={user.name}
              style={{ width: 34, height: 34, borderRadius: '50%', border: '2px solid var(--primary)' }} />
          )}
          <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{user?.name}</span>
          {user?.role === 'admin' && (
            <button onClick={() => navigate('/admin')} style={{
              background: 'var(--surface2)', border: '1px solid var(--border)',
              color: 'var(--text)', borderRadius: '8px', padding: '0.4rem 1rem',
              fontSize: '0.85rem', fontWeight: 500,
            }}>Admin</button>
          )}
          <button onClick={handleLogout} style={{
            background: 'transparent', border: '1px solid var(--border)',
            color: 'var(--text-muted)', borderRadius: '8px', padding: '0.4rem 1rem',
            fontSize: '0.85rem',
          }}>Logout</button>
        </div>
      </nav>

      {/* Main */}
      <main style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '2rem',
      }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem', textAlign: 'center' }}>
          Welcome, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem', textAlign: 'center' }}>
          {alreadySubmitted
            ? 'You have already submitted the test.'
            : 'Test your JavaScript knowledge — 25 questions, 60 minutes.'}
        </p>

        {/* Section cards */}
        <div style={{
          display: 'flex', gap: '1.25rem', flexWrap: 'wrap',
          justifyContent: 'center', marginBottom: '2.5rem',
        }}>
          {sections.map((s) => (
            <div key={s.sub} style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '14px',
              padding: '1.5rem 2rem',
              minWidth: '180px',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{s.icon}</div>
              <div style={{ fontWeight: 700, color: s.color, fontSize: '1.1rem' }}>{s.label}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Rules */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: '14px', padding: '1.5rem 2rem',
          maxWidth: '520px', width: '100%', marginBottom: '2rem',
        }}>
          <h3 style={{ marginBottom: '0.75rem', fontSize: '1rem', color: 'var(--warning)' }}>
            ⚠️ Test Rules
          </h3>
          <ul style={{ paddingLeft: '1.25rem', color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 2 }}>
            <li>Test opens in <strong style={{ color: 'var(--text)' }}>fullscreen mode</strong> automatically</li>
            <li>Exiting fullscreen is recorded</li>
            <li>Tab switching is detected and logged</li>
            <li>Copy-paste is disabled during the test</li>
            <li>60 minutes total — timer never pauses</li>
            <li>You can only submit once</li>
            <li>Navigate any question using the top grid</li>
          </ul>
        </div>

        {checking ? (
          <div style={{ color: 'var(--text-muted)' }}>Checking status…</div>
        ) : alreadySubmitted ? (
          <button onClick={() => navigate('/result')} style={{
            background: 'var(--primary)', color: '#fff', border: 'none',
            borderRadius: '10px', padding: '0.85rem 2.5rem',
            fontSize: '1rem', fontWeight: 600,
          }}>
            View My Results
          </button>
        ) : (
          <button onClick={() => navigate('/test')} style={{
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--purple) 100%)',
            color: '#fff', border: 'none', borderRadius: '10px',
            padding: '0.85rem 2.5rem', fontSize: '1.05rem', fontWeight: 700,
            boxShadow: '0 4px 20px rgba(108,99,255,0.4)',
            transition: 'transform 0.15s ease, box-shadow 0.15s ease',
          }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(108,99,255,0.5)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(108,99,255,0.4)'; }}
          >
            🚀 Start Test
          </button>
        )}
      </main>
    </div>
  );
}
