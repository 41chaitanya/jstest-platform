import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../hooks/useApi';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const btnRef = useRef(null);

  useEffect(() => {
    // Load the GIS script once
    if (!document.getElementById('gis-script')) {
      const script = document.createElement('script');
      script.id = 'gis-script';
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = initGIS;
      document.head.appendChild(script);
    } else {
      // Script already loaded (e.g. hot-reload)
      if (window.google) initGIS();
    }
  }, []);

  function initGIS() {
    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: handleCredentialResponse,
      ux_mode: 'popup',
    });

    window.google.accounts.id.renderButton(btnRef.current, {
      theme: 'outline',
      size: 'large',
      text: 'signin_with',
      shape: 'rectangular',
      width: 320,
    });

    // Also show One Tap prompt
    window.google.accounts.id.prompt();
  }

  async function handleCredentialResponse({ credential }) {
    try {
      const { data } = await api.post('/api/auth/google', { credential });
      login(data.token);
      navigate('/home', { replace: true });
    } catch (err) {
      console.error('Login failed:', err);
      navigate('/login?error=auth_failed', { replace: true });
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #0f1117 0%, #1a1d27 100%)',
      padding: '1rem',
    }}>
      {/* Decorative blobs */}
      <div style={{
        position: 'fixed', top: '-200px', left: '-200px',
        width: '500px', height: '500px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(108,99,255,0.15) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'fixed', bottom: '-200px', right: '-100px',
        width: '600px', height: '600px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(168,85,247,0.1) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '20px',
        padding: '3rem 2.5rem',
        maxWidth: '420px',
        width: '100%',
        textAlign: 'center',
        boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
        position: 'relative',
        zIndex: 1,
      }}>
        {/* Logo / Icon */}
        <div style={{
          width: 72, height: 72, borderRadius: '18px',
          background: 'linear-gradient(135deg, var(--primary) 0%, var(--purple) 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 1.5rem',
          fontSize: '2rem',
          boxShadow: '0 8px 24px rgba(108,99,255,0.4)',
        }}>
          ⚡
        </div>

        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem' }}>
          JS Test Platform
        </h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '0.5rem', fontSize: '0.95rem' }}>
          25 Questions · JavaScript · MCQ &amp; MSQ
        </p>
        <div style={{
          display: 'flex', gap: '0.5rem', justifyContent: 'center',
          marginBottom: '2rem', flexWrap: 'wrap',
        }}>
          {['5 Basic', '10 DOM', '10 Async'].map((tag) => (
            <span key={tag} style={{
              background: 'var(--surface2)', border: '1px solid var(--border)',
              borderRadius: '20px', padding: '2px 10px', fontSize: '0.78rem',
              color: 'var(--text-muted)',
            }}>{tag}</span>
          ))}
        </div>

        {/* GIS renders the real Google button here */}
        <div
          ref={btnRef}
          style={{ display: 'flex', justifyContent: 'center' }}
        />

        <p style={{
          marginTop: '1.5rem', fontSize: '0.8rem',
          color: 'var(--text-muted)', lineHeight: 1.5,
        }}>
          By signing in you agree to take the test honestly.<br />
          The test runs in fullscreen. Tab switching is monitored.
        </p>
      </div>
    </div>
  );
}
