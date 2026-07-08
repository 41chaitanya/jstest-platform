import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import api from '../hooks/useApi';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';

export default function ResultPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    api.get('/api/test/result')
      .then(({ data }) => { setResult(data); setLoading(false); })
      .catch(() => { navigate('/home', { replace: true }); });
  }, []); // eslint-disable-line

  if (loading) return <Spinner fullscreen />;

  const pct = Math.round((result.marksObtained / result.totalMarks) * 100);
  const grade = pct >= 80 ? { label: 'Excellent', color: '#22c55e' }
    : pct >= 60 ? { label: 'Good', color: '#6c63ff' }
    : pct >= 40 ? { label: 'Average', color: '#f59e0b' }
    : { label: 'Needs Work', color: '#ef4444' };

  const reasonLabel = result.forcedZeroReason === 'tab_switch'
    ? 'You switched tabs or minimised the window during the test.'
    : result.forcedZeroReason === 'fullscreen_exit'
    ? 'You exited fullscreen mode during the test.'
    : 'A test violation was detected.';

  const formatTime = (s) => {
    const m = Math.floor(s / 60); const sec = s % 60;
    return `${m}m ${sec}s`;
  };

  const sectionStats = ['Basic JavaScript', 'DOM', 'Async JS & Promises'].map((sec) => {
    const qs = result.answers.filter((a) => a.section === sec);
    const correct = qs.filter((a) => a.isCorrect).length;
    return { section: sec, correct, total: qs.length };
  });

  return (
    <div style={{ minHeight:'100vh',background:'var(--bg)',padding:'2rem 1rem' }}>
      <div style={{ maxWidth:820,margin:'0 auto' }}>
        {/* Header */}
        <div style={{ textAlign:'center',marginBottom:'2rem' }}>
          <div style={{ fontSize:'3.5rem',marginBottom:'0.5rem' }}>
            {pct >= 60 ? '🎉' : pct >= 40 ? '💪' : '📚'}
          </div>
          <h1 style={{ fontSize:'2rem',fontWeight:700,marginBottom:'0.25rem' }}>Test Complete!</h1>
          <p style={{ color:'var(--text-muted)' }}>Here are your results, {user?.name?.split(' ')[0]}</p>
        </div>

        {/* Disqualification notice */}
        {result.forcedZero && (
          <div style={{ background:'rgba(239,68,68,0.1)',border:'1px solid rgba(239,68,68,0.4)',borderRadius:'12px',padding:'1.25rem 1.5rem',marginBottom:'1.5rem',display:'flex',gap:'1rem',alignItems:'flex-start' }}>
            <span style={{ fontSize:'1.5rem',flexShrink:0 }}>🚫</span>
            <div>
              <div style={{ fontWeight:700,color:'#ef4444',marginBottom:'0.25rem',fontSize:'1rem' }}>
                Test Terminated — Score: 0
              </div>
              <div style={{ color:'var(--text-muted)',fontSize:'0.9rem',lineHeight:1.6 }}>
                {reasonLabel} Your test was automatically ended and your score has been set to 0.
              </div>
            </div>
          </div>
        )}

        {/* Score card */}
        <div style={{ background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'16px',padding:'2rem',textAlign:'center',marginBottom:'1.5rem',boxShadow:'var(--shadow)' }}>
          <div style={{ fontSize:'3.5rem',fontWeight:800,color:grade.color,lineHeight:1 }}>
            {result.marksObtained}/{result.totalMarks}
          </div>
          <div style={{ fontSize:'1.4rem',color:'var(--text-muted)',marginBottom:'0.5rem' }}>{pct}%</div>
          <span style={{ background:`${grade.color}22`,color:grade.color,borderRadius:'20px',padding:'4px 16px',fontWeight:700,fontSize:'1rem' }}>
            {grade.label}
          </span>
          <div style={{ display:'flex',justifyContent:'center',gap:'2rem',marginTop:'1.5rem',flexWrap:'wrap' }}>
            <Stat label="Time Taken" value={formatTime(result.timeTakenSeconds)} />
            <Stat label="Submitted" value={new Date(result.submittedAt).toLocaleDateString()} />
          </div>
        </div>

        {/* Section breakdown */}
        <div style={{ display:'flex',gap:'1rem',marginBottom:'1.5rem',flexWrap:'wrap' }}>
          {sectionStats.map((s) => (
            <div key={s.section} style={{ flex:1,minWidth:160,background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'12px',padding:'1.25rem',textAlign:'center' }}>
              <div style={{ fontWeight:700,fontSize:'1.25rem',color: s.correct===s.total?'var(--success)':'var(--primary)' }}>{s.correct}/{s.total}</div>
              <div style={{ color:'var(--text-muted)',fontSize:'0.82rem',marginTop:'0.25rem' }}>{s.section}</div>
            </div>
          ))}
        </div>

        {/* Answer review */}
        <h2 style={{ fontSize:'1.1rem',fontWeight:700,marginBottom:'1rem' }}>Answer Review</h2>
        <div style={{ display:'flex',flexDirection:'column',gap:'0.75rem',marginBottom:'2rem' }}>
          {result.answers.map((a, i) => (
            <div key={i} style={{ background:'var(--surface)',border:`1px solid ${a.isCorrect?'rgba(34,197,94,0.3)':'rgba(239,68,68,0.3)'}`,borderRadius:'12px',overflow:'hidden' }}>
              <button onClick={() => setExpanded(expanded===i?null:i)} style={{ width:'100%',display:'flex',alignItems:'center',gap:'1rem',padding:'1rem 1.25rem',background:'transparent',border:'none',cursor:'pointer',color:'var(--text)',textAlign:'left' }}>
                <span style={{ width:28,height:28,borderRadius:'50%',background:a.isCorrect?'rgba(34,197,94,0.2)':'rgba(239,68,68,0.2)',border:`2px solid ${a.isCorrect?'var(--success)':'var(--danger)'}`,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,fontSize:'0.8rem' }}>
                  {a.isCorrect?'✓':'✗'}
                </span>
                <span style={{ flex:1,fontSize:'0.9rem',color:'var(--text)',lineHeight:1.5,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>
                  Q{i+1}. {a.question?.split('\n')[0]?.replace(/```[a-z]*/g,'')?.substring(0,80)}…
                </span>
                <span style={{ color: a.isCorrect ? 'var(--success)' : 'var(--danger)', fontWeight:700, fontSize:'0.85rem', flexShrink:0, marginRight:'0.5rem' }}>
                  {a.marksAwarded}/1
                </span>
                <span style={{ color:'var(--text-muted)',fontSize:'0.8rem',flexShrink:0 }}>{expanded===i?'▲':'▼'}</span>
              </button>

              {expanded===i && (
                <div style={{ padding:'0 1.25rem 1.25rem',borderTop:'1px solid var(--border)' }}>
                  {/* Question text */}
                  <div style={{ fontSize:'0.9rem',marginBottom:'1rem',lineHeight:1.7 }}>
                    <ReactMarkdown components={{ code:({children})=><code style={{background:'#0d1117',padding:'2px 6px',borderRadius:'4px',fontFamily:'JetBrains Mono,monospace',fontSize:'0.9em'}}>{children}</code>, pre:({children})=><pre style={{background:'#0d1117',border:'1px solid var(--border)',borderRadius:'8px',padding:'10px 14px',overflowX:'auto',fontSize:'0.82rem',margin:'0.5rem 0'}}>{children}</pre> }}>
                      {a.question}
                    </ReactMarkdown>
                  </div>

                  {/* Student's selected options — no correct/incorrect highlighting */}
                  <div style={{ marginBottom:'0.75rem' }}>
                    <div style={{ fontSize:'0.78rem',color:'var(--text-muted)',marginBottom:'0.4rem',textTransform:'uppercase',letterSpacing:'0.05em' }}>
                      Your answer
                    </div>
                    {a.selectedOptions?.length > 0 ? (
                      <div style={{ display:'flex',flexDirection:'column',gap:'0.4rem' }}>
                        {a.options?.map((opt, idx) => {
                          const wasSelected = a.selectedOptions?.includes(idx);
                          if (!wasSelected) return null;
                          return (
                            <div key={idx} style={{ padding:'0.5rem 0.75rem',borderRadius:'7px',border:'1px solid var(--border)',background:'var(--surface2)',fontSize:'0.88rem' }}>
                              {String.fromCharCode(65+idx)}. {opt}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div style={{ fontSize:'0.88rem',color:'var(--text-muted)',fontStyle:'italic' }}>Not answered</div>
                    )}
                  </div>

                  {/* Marks */}
                  <div style={{ display:'flex',alignItems:'center',gap:'0.5rem',fontSize:'0.88rem' }}>
                    <span style={{ color:'var(--text-muted)' }}>Marks:</span>
                    <span style={{ fontWeight:700, color: a.isCorrect ? 'var(--success)' : 'var(--danger)' }}>
                      {a.marksAwarded} / 1
                    </span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{ textAlign:'center' }}>
          <button onClick={() => navigate('/home')} style={{ background:'var(--primary)',color:'#fff',border:'none',borderRadius:'10px',padding:'0.75rem 2rem',fontWeight:600,cursor:'pointer' }}>
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div style={{ textAlign:'center' }}>
      <div style={{ fontWeight:700,fontSize:'1rem' }}>{value}</div>
      <div style={{ color:'var(--text-muted)',fontSize:'0.8rem' }}>{label}</div>
    </div>
  );
}
