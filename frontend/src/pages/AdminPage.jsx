import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../hooks/useApi';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';

export default function AdminPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('date'); // 'date' | 'score'
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/api/admin/stats'),
      api.get('/api/admin/results'),
    ]).then(([s, r]) => {
      setStats(s.data);
      setResults(r.data.results);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const filtered = results
    .filter((r) => {
      const q = search.toLowerCase();
      return (
        r.studentName?.toLowerCase().includes(q) ||
        r.studentEmail?.toLowerCase().includes(q)
      );
    })
    .sort((a, b) =>
      sortBy === 'score'
        ? b.marksObtained - a.marksObtained
        : new Date(b.submittedAt) - new Date(a.submittedAt)
    );

  const formatTime = (s) => {
    const m = Math.floor(s / 60); const sec = s % 60;
    return `${m}m ${sec}s`;
  };

  if (loading) return <Spinner fullscreen />;

  return (
    <div style={{ minHeight:'100vh',background:'var(--bg)' }}>
      {/* Navbar */}
      <nav style={{ display:'flex',alignItems:'center',justifyContent:'space-between',padding:'1rem 2rem',borderBottom:'1px solid var(--border)',background:'var(--surface)' }}>
        <div style={{ display:'flex',alignItems:'center',gap:'0.75rem' }}>
          <span style={{ fontSize:'1.4rem' }}>🛡️</span>
          <span style={{ fontWeight:700,fontSize:'1.1rem' }}>Admin Dashboard</span>
        </div>
        <div style={{ display:'flex',alignItems:'center',gap:'1rem' }}>
          {user?.avatar && <img src={user.avatar} alt={user.name} style={{ width:34,height:34,borderRadius:'50%',border:'2px solid var(--primary)' }} />}
          <span style={{ color:'var(--text-muted)',fontSize:'0.9rem' }}>{user?.name}</span>
          <button onClick={() => navigate('/home')} style={{ background:'var(--surface2)',border:'1px solid var(--border)',color:'var(--text)',borderRadius:'8px',padding:'0.4rem 1rem',fontSize:'0.85rem',cursor:'pointer' }}>Home</button>
          <button onClick={handleLogout} style={{ background:'transparent',border:'1px solid var(--border)',color:'var(--text-muted)',borderRadius:'8px',padding:'0.4rem 1rem',fontSize:'0.85rem',cursor:'pointer' }}>Logout</button>
        </div>
      </nav>

      <div style={{ maxWidth:1100,margin:'0 auto',padding:'2rem 1rem' }}>
        {/* Stats row */}
        {stats && (
          <div style={{ display:'flex',gap:'1rem',marginBottom:'2rem',flexWrap:'wrap' }}>
            {[
              { label:'Total Students', value:stats.totalStudents, icon:'👥', color:'var(--primary)' },
              { label:'Submitted Tests', value:stats.totalSubmissions, icon:'📝', color:'var(--success)' },
              { label:'Average Score', value:`${stats.averageScore}/25`, icon:'📊', color:'var(--warning)' },
              { label:'Pass Rate (≥60%)', value:`${stats.passRate}%`, icon:'🎯', color:'var(--purple)' },
            ].map((s) => (
              <div key={s.label} style={{ flex:'1 1 180px',background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'14px',padding:'1.25rem 1.5rem' }}>
                <div style={{ fontSize:'1.8rem',marginBottom:'0.25rem' }}>{s.icon}</div>
                <div style={{ fontSize:'1.6rem',fontWeight:800,color:s.color }}>{s.value}</div>
                <div style={{ color:'var(--text-muted)',fontSize:'0.82rem',marginTop:'0.2rem' }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Filters */}
        <div style={{ display:'flex',gap:'1rem',marginBottom:'1.25rem',flexWrap:'wrap',alignItems:'center' }}>
          <input
            value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email…"
            style={{ flex:1,minWidth:220,background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'8px',padding:'0.6rem 1rem',color:'var(--text)',fontSize:'0.9rem',outline:'none' }}
          />
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
            style={{ background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'8px',padding:'0.6rem 1rem',color:'var(--text)',fontSize:'0.9rem',outline:'none',cursor:'pointer' }}>
            <option value="date">Sort by Date</option>
            <option value="score">Sort by Score</option>
          </select>
          <span style={{ color:'var(--text-muted)',fontSize:'0.85rem' }}>{filtered.length} result{filtered.length!==1?'s':''}</span>
        </div>

        {/* Results table */}
        {filtered.length === 0 ? (
          <div style={{ textAlign:'center',padding:'3rem',color:'var(--text-muted)' }}>No results yet.</div>
        ) : (
          <div style={{ display:'flex',flexDirection:'column',gap:'0.75rem' }}>
            {filtered.map((r, i) => {
              const pct = Math.round((r.marksObtained / r.totalMarks) * 100);
              const scoreColor = pct >= 80 ? 'var(--success)' : pct >= 60 ? 'var(--primary)' : pct >= 40 ? 'var(--warning)' : 'var(--danger)';
              return (
                <div key={r._id} style={{ background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'12px',overflow:'hidden' }}>
                  <button onClick={() => setExpanded(expanded===i?null:i)}
                    style={{ width:'100%',display:'flex',alignItems:'center',gap:'1rem',padding:'1rem 1.25rem',background:'transparent',border:'none',cursor:'pointer',color:'var(--text)',textAlign:'left',flexWrap:'wrap' }}>
                    {r.student?.avatar && <img src={r.student.avatar} alt="" style={{ width:36,height:36,borderRadius:'50%',flexShrink:0 }} />}
                    <div style={{ flex:1,minWidth:160 }}>
                      <div style={{ fontWeight:600,fontSize:'0.95rem' }}>{r.studentName}</div>
                      <div style={{ color:'var(--text-muted)',fontSize:'0.82rem' }}>{r.studentEmail}</div>
                    </div>
                    <div style={{ display:'flex',gap:'1.5rem',flexWrap:'wrap',alignItems:'center' }}>
                      <div style={{ textAlign:'center' }}>
                        <div style={{ fontWeight:800,fontSize:'1.1rem',color:scoreColor }}>{r.marksObtained}/{r.totalMarks}</div>
                        <div style={{ color:'var(--text-muted)',fontSize:'0.75rem' }}>Score ({pct}%)</div>
                      </div>
                      <div style={{ textAlign:'center' }}>
                        <div style={{ fontWeight:600,fontSize:'0.9rem' }}>{formatTime(r.timeTakenSeconds)}</div>
                        <div style={{ color:'var(--text-muted)',fontSize:'0.75rem' }}>Time</div>
                      </div>
                      <div style={{ textAlign:'center' }}>
                        <div style={{ fontWeight:600,fontSize:'0.9rem',color: r.tabSwitchCount>0?'var(--warning)':'var(--success)' }}>
                          {r.tabSwitchCount}
                        </div>
                        <div style={{ color:'var(--text-muted)',fontSize:'0.75rem' }}>Tab switches</div>
                      </div>
                      <div style={{ textAlign:'center' }}>
                        <div style={{ fontWeight:600,fontSize:'0.9rem',color: r.fullscreenExitCount>0?'var(--warning)':'var(--success)' }}>
                          {r.fullscreenExitCount}
                        </div>
                        <div style={{ color:'var(--text-muted)',fontSize:'0.75rem' }}>FS exits</div>
                      </div>
                      <div style={{ color:'var(--text-muted)',fontSize:'0.8rem',textAlign:'right',minWidth:90 }}>
                        {new Date(r.submittedAt).toLocaleDateString()}<br/>
                        <span style={{ fontSize:'0.75rem' }}>{new Date(r.submittedAt).toLocaleTimeString()}</span>
                      </div>
                      <span style={{ color:'var(--text-muted)' }}>{expanded===i?'▲':'▼'}</span>
                    </div>
                  </button>

                  {expanded===i && (
                    <div style={{ padding:'0 1.25rem 1.25rem',borderTop:'1px solid var(--border)' }}>
                      <div style={{ display:'flex',gap:'1rem',flexWrap:'wrap',marginBottom:'1rem',paddingTop:'0.75rem' }}>
                        <Flag label="Copy-paste attempts" value={r.copyPasteAttempts} warn={r.copyPasteAttempts>0} />
                        <Flag label="Tab switches" value={r.tabSwitchCount} warn={r.tabSwitchCount>0} />
                        <Flag label="Fullscreen exits" value={r.fullscreenExitCount} warn={r.fullscreenExitCount>0} />
                      </div>
                      <h4 style={{ marginBottom:'0.75rem',fontSize:'0.9rem',color:'var(--text-muted)' }}>Answer breakdown (by section)</h4>
                      <div style={{ display:'flex',gap:'0.75rem',flexWrap:'wrap' }}>
                        {['Basic JavaScript','DOM','Async JS & Promises'].map((sec) => {
                          const qs = r.answers?.filter((a)=>a.section===sec)||[];
                          const correct = qs.filter((a)=>a.isCorrect).length;
                          return (
                            <div key={sec} style={{ background:'var(--surface2)',borderRadius:'8px',padding:'0.6rem 1rem',fontSize:'0.85rem' }}>
                              <span style={{ fontWeight:700,color:'var(--primary)' }}>{correct}/{qs.length}</span>
                              <span style={{ color:'var(--text-muted)',marginLeft:'0.4rem' }}>{sec}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function Flag({ label, value, warn }) {
  return (
    <div style={{ background:`${warn?'rgba(245,158,11,0.1)':'rgba(34,197,94,0.08)'}`,border:`1px solid ${warn?'rgba(245,158,11,0.3)':'rgba(34,197,94,0.3)'}`,borderRadius:'8px',padding:'0.4rem 0.85rem',fontSize:'0.82rem' }}>
      <span style={{ color:warn?'var(--warning)':'var(--success)',fontWeight:700 }}>{value}</span>
      <span style={{ color:'var(--text-muted)',marginLeft:'0.4rem' }}>{label}</span>
    </div>
  );
}
