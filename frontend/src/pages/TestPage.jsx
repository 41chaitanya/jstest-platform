import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import api from '../hooks/useApi';
import Spinner from '../components/Spinner';

// ── Status colour map ─────────────────────────────────────────────────────────
const STATUS_COLOR = {
  unattempted: '#2e3245',
  attempted:   '#22c55e',   // green
  skipped:     '#ef4444',   // red
  marked:      '#f59e0b',   // yellow
  submitted:   '#a855f7',   // purple
};

const TOTAL_TIME = 60 * 60; // 60 minutes in seconds

export default function TestPage() {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({}); // { [questionId]: { selectedOptions: [], status } }
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [warningMsg, setWarningMsg] = useState('');
  const [started, setStarted] = useState(false);

  // Anti-cheat counters (sent with submission)
  const tabSwitchCount = useRef(0);
  const fsExitCount = useRef(0);
  const copyPasteCount = useRef(0);
  const startTime = useRef(null);

  // ── Load questions ──────────────────────────────────────────────────────────
  useEffect(() => {
    api.get('/api/test/questions')
      .then(({ data }) => {
        setQuestions(data.questions);
        const initial = {};
        data.questions.forEach((q) => {
          initial[q.id] = { selectedOptions: [], status: 'unattempted' };
        });
        setAnswers(initial);
        setLoading(false);
      })
      .catch((err) => {
        if (err.response?.data?.submitted) {
          navigate('/result', { replace: true });
        } else {
          setError('Failed to load questions. Please refresh.');
          setLoading(false);
        }
      });
  }, []); // eslint-disable-line

  // ── Timer ───────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!started) return;
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(interval);
          handleSubmit(true); // auto-submit
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [started]); // eslint-disable-line

  // ── Fullscreen management ───────────────────────────────────────────────────
  const enterFullscreen = useCallback(() => {
    const el = document.documentElement;
    const req = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen;
    if (req) req.call(el).catch(() => {});
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      const inFs = !!(
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement
      );
      setIsFullscreen(inFs);
      if (!inFs && started) {
        fsExitCount.current += 1;
        // Immediately terminate the test with zero marks
        handleForcedZeroSubmit('fullscreen_exit');
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    document.addEventListener('mozfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
      document.removeEventListener('mozfullscreenchange', onFsChange);
    };
  }, [started, enterFullscreen]); // eslint-disable-line

  // ── Visibility / tab switch detection ──────────────────────────────────────
  useEffect(() => {
    if (!started) return;
    const onVisibility = () => {
      if (document.hidden) {
        tabSwitchCount.current += 1;
        // Immediately terminate the test with zero marks
        handleForcedZeroSubmit('tab_switch');
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [started]); // eslint-disable-line

  // ── Copy-paste / right-click prevention ────────────────────────────────────
  useEffect(() => {
    if (!started) return;
    const block = (e) => {
      e.preventDefault();
      copyPasteCount.current += 1;
      showWarning('⚠️ Copy-paste is not allowed during the test.');
    };
    const blockCtx = (e) => e.preventDefault();
    document.addEventListener('copy', block);
    document.addEventListener('paste', block);
    document.addEventListener('cut', block);
    document.addEventListener('contextmenu', blockCtx);
    return () => {
      document.removeEventListener('copy', block);
      document.removeEventListener('paste', block);
      document.removeEventListener('cut', block);
      document.removeEventListener('contextmenu', blockCtx);
    };
  }, [started]);

  // ── Block keyboard shortcuts ────────────────────────────────────────────────
  useEffect(() => {
    if (!started) return;
    const onKey = (e) => {
      // Block F12, Ctrl+Shift+I/J/C, Ctrl+U, Ctrl+S, Ctrl+P
      if (
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && ['i','j','c'].includes(e.key.toLowerCase())) ||
        (e.ctrlKey && ['u','s','p'].includes(e.key.toLowerCase()))
      ) {
        e.preventDefault();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [started]);

  const showWarning = (msg) => {
    setWarningMsg(msg);
    setTimeout(() => setWarningMsg(''), 4000);
  };

  // ── Start test (enter fullscreen first) ────────────────────────────────────
  const handleStart = () => {
    enterFullscreen();
    startTime.current = Date.now();
    setStarted(true);
  };

  // ── Answer selection ────────────────────────────────────────────────────────
  const toggleOption = (qId, optIndex, type) => {
    setAnswers((prev) => {
      const cur = prev[qId] || { selectedOptions: [], status: 'unattempted' };
      let selected;
      if (type === 'mcq') {
        // Single select — toggle off if same, else replace
        selected = cur.selectedOptions[0] === optIndex ? [] : [optIndex];
      } else {
        // MSQ — multi-select toggle
        selected = cur.selectedOptions.includes(optIndex)
          ? cur.selectedOptions.filter((i) => i !== optIndex)
          : [...cur.selectedOptions, optIndex];
      }
      return {
        ...prev,
        [qId]: {
          selectedOptions: selected,
          status: selected.length > 0 ? 'attempted' : 'unattempted',
        },
      };
    });
  };

  const markQuestion = (qId, status) => {
    setAnswers((prev) => ({
      ...prev,
      [qId]: { ...prev[qId], status },
    }));
  };

  // ── Submit ──────────────────────────────────────────────────────────────────
  const handleSubmit = useCallback(async (isAuto = false) => {
    if (submitting) return;
    if (!isAuto) {
      const confirmed = window.confirm(
        'Are you sure you want to submit the test? This cannot be undone.'
      );
      if (!confirmed) return;
    }
    setSubmitting(true);

    const elapsed = startTime.current
      ? Math.round((Date.now() - startTime.current) / 1000)
      : TOTAL_TIME - timeLeft;

    const payload = {
      answers: Object.entries(answers).map(([qId, a]) => ({
        questionId: parseInt(qId),
        selectedOptions: a.selectedOptions,
        status: a.status,
      })),
      timeTakenSeconds: elapsed,
      tabSwitchCount: tabSwitchCount.current,
      fullscreenExitCount: fsExitCount.current,
      copyPasteAttempts: copyPasteCount.current,
    };

    try {
      await api.post('/api/test/submit', payload);
      // Exit fullscreen before navigating
      if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      navigate('/result', { replace: true });
    } catch (err) {
      if (err.response?.data?.submitted) {
        navigate('/result', { replace: true });
      } else {
        setError('Submission failed. Please try again.');
        setSubmitting(false);
      }
    }
  }, [answers, timeLeft, submitting, navigate]); // eslint-disable-line

  // ── Forced zero submit (fullscreen exit / tab switch) ─────────────────────
  const handleForcedZeroSubmit = useCallback(async (reason) => {
    if (submitting) return;
    setSubmitting(true);

    const elapsed = startTime.current
      ? Math.round((Date.now() - startTime.current) / 1000)
      : TOTAL_TIME - timeLeft;

    const payload = {
      answers: Object.entries(answers).map(([qId, a]) => ({
        questionId: parseInt(qId),
        selectedOptions: [],
        status: 'unattempted',
      })),
      timeTakenSeconds: elapsed,
      tabSwitchCount: tabSwitchCount.current,
      fullscreenExitCount: fsExitCount.current,
      copyPasteAttempts: copyPasteCount.current,
      forcedZero: true,
      forcedZeroReason: reason,
    };

    try {
      await api.post('/api/test/submit', payload);
    } catch {
      // Even if it fails (e.g. already submitted), redirect to result
    }
    if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
    navigate('/result', { replace: true });
  }, [answers, timeLeft, submitting, navigate]); // eslint-disable-line

  // ── Format timer ────────────────────────────────────────────────────────────
  const formatTime = (secs) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h > 0 ? h + ':' : ''}${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // ── Renders ─────────────────────────────────────────────────────────────────
  if (loading) return <Spinner fullscreen />;
  if (error) return (
    <div style={{ display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',flexDirection:'column',gap:'1rem' }}>
      <p style={{ color:'var(--danger)' }}>{error}</p>
      <button onClick={() => window.location.reload()} style={{ background:'var(--primary)',color:'#fff',border:'none',borderRadius:'8px',padding:'0.6rem 1.5rem',cursor:'pointer' }}>Retry</button>
    </div>
  );

  // Pre-start overlay
  if (!started) {
    return (
      <div style={{ minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background:'var(--bg)',padding:'2rem' }}>
        <div style={{ background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'20px',padding:'3rem 2.5rem',maxWidth:'460px',width:'100%',textAlign:'center',boxShadow:'var(--shadow)' }}>
          <div style={{ fontSize:'3rem',marginBottom:'1rem' }}>🚀</div>
          <h2 style={{ fontSize:'1.5rem',fontWeight:700,marginBottom:'0.75rem' }}>Ready to Start?</h2>
          <p style={{ color:'var(--text-muted)',marginBottom:'1.5rem',fontSize:'0.95rem' }}>
            The test will open in <strong style={{color:'var(--text)'}}>fullscreen</strong>.<br/>
            25 questions · 60 minute timer · No second chances.
          </p>
          <button onClick={handleStart} style={{ background:'linear-gradient(135deg,var(--primary) 0%,var(--purple) 100%)',color:'#fff',border:'none',borderRadius:'10px',padding:'0.9rem 2.5rem',fontSize:'1rem',fontWeight:700,cursor:'pointer',boxShadow:'0 4px 20px rgba(108,99,255,0.4)' }}>
            Begin Test
          </button>
        </div>
      </div>
    );
  }

  const q = questions[current];
  const qAnswer = answers[q?.id] || { selectedOptions: [], status: 'unattempted' };
  const timerDanger = timeLeft < 300; // red when < 5 min

  return (
    <div style={{ minHeight:'100vh',display:'flex',flexDirection:'column',background:'var(--bg)',userSelect:'none' }}>

      {/* Warning banner */}
      {warningMsg && (
        <div style={{ position:'fixed',top:0,left:0,right:0,zIndex:9999,background:'#7c2d12',color:'#fed7aa',padding:'0.75rem 1.5rem',textAlign:'center',fontWeight:600,fontSize:'0.95rem' }}>
          {warningMsg}
        </div>
      )}

      {/* ── Top bar ── */}
      <div style={{ background:'var(--surface)',borderBottom:'1px solid var(--border)',padding:'0.75rem 1.5rem',display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:'0.5rem' }}>
        <span style={{ fontWeight:700,fontSize:'1rem' }}>⚡ JS Test</span>

        {/* Timer */}
        <div style={{ background: timerDanger ? 'rgba(239,68,68,0.15)' : 'var(--surface2)', border:`1px solid ${timerDanger ? 'var(--danger)' : 'var(--border)'}`, borderRadius:'8px', padding:'0.4rem 1rem', fontFamily:'JetBrains Mono,monospace', fontWeight:700, fontSize:'1.1rem', color: timerDanger ? 'var(--danger)' : 'var(--text)' }}>
          ⏱ {formatTime(timeLeft)}
        </div>

        <div style={{ display:'flex',gap:'0.5rem',alignItems:'center' }}>
          <span style={{ fontSize:'0.8rem',color:'var(--text-muted)' }}>Q {current + 1}/{questions.length}</span>
          <button onClick={() => handleSubmit(false)} disabled={submitting} style={{ background:'var(--danger)',color:'#fff',border:'none',borderRadius:'8px',padding:'0.45rem 1.2rem',fontWeight:600,fontSize:'0.9rem',cursor:'pointer',opacity:submitting?0.6:1 }}>
            {submitting ? 'Submitting…' : 'Submit Test'}
          </button>
        </div>
      </div>

      {/* ── Question nav grid ── */}
      <div style={{ background:'var(--surface)',borderBottom:'1px solid var(--border)',padding:'0.75rem 1.5rem',overflowX:'auto' }}>
        <div style={{ display:'flex',gap:'6px',flexWrap:'wrap',minWidth:'max-content' }}>
          {questions.map((q, i) => {
            const a = answers[q.id] || {};
            const color = STATUS_COLOR[a.status] || STATUS_COLOR.unattempted;
            const isCur = i === current;
            return (
              <button key={q.id} onClick={() => setCurrent(i)}
                title={`Q${i+1}: ${a.status}`}
                style={{ width:36,height:36,borderRadius:'6px',border: isCur ? '2px solid #fff' : '2px solid transparent', background:color, color:'#fff',fontWeight:700,fontSize:'0.8rem', cursor:'pointer', boxShadow: isCur ? '0 0 0 3px rgba(255,255,255,0.3)' : 'none', transition:'transform 0.1s', transform: isCur ? 'scale(1.15)' : 'scale(1)' }}>
                {i + 1}
              </button>
            );
          })}
        </div>
        {/* Legend */}
        <div style={{ display:'flex',gap:'1rem',marginTop:'0.6rem',flexWrap:'wrap' }}>
          {[['attempted','Attempted'],['skipped','Skipped'],['marked','Marked'],['submitted','Submitted'],['unattempted','Not visited']].map(([k,l]) => (
            <span key={k} style={{ display:'flex',alignItems:'center',gap:'5px',fontSize:'0.75rem',color:'var(--text-muted)' }}>
              <span style={{ width:12,height:12,borderRadius:'3px',background:STATUS_COLOR[k],display:'inline-block' }} />{l}
            </span>
          ))}
        </div>
      </div>

      {/* ── Question body ── */}
      <div style={{ flex:1,overflowY:'auto',padding:'1.5rem',maxWidth:'820px',width:'100%',margin:'0 auto' }}>
        {/* Section + type badge */}
        <div style={{ display:'flex',gap:'0.5rem',marginBottom:'1rem',flexWrap:'wrap' }}>
          <span style={{ background:'var(--surface2)',border:'1px solid var(--border)',borderRadius:'20px',padding:'3px 12px',fontSize:'0.78rem',color:'var(--text-muted)' }}>
            {q.section}
          </span>
          <span style={{ background: q.type==='msq' ? 'rgba(168,85,247,0.15)' : 'rgba(108,99,255,0.15)', border:`1px solid ${q.type==='msq'?'var(--purple)':'var(--primary)'}`, borderRadius:'20px',padding:'3px 12px',fontSize:'0.78rem',color: q.type==='msq'?'var(--purple)':'var(--primary)' }}>
            {q.type === 'msq' ? 'MSQ — Multiple Correct' : 'MCQ — Single Correct'}
          </span>
          <span style={{ background:'var(--surface2)',border:'1px solid var(--border)',borderRadius:'20px',padding:'3px 12px',fontSize:'0.78rem',color:'var(--text-muted)' }}>
            {q.difficulty}
          </span>
        </div>

        <h2 style={{ fontSize:'1.05rem',fontWeight:600,marginBottom:'1.5rem',lineHeight:1.7 }}>
          <span style={{ color:'var(--text-muted)',marginRight:'0.5rem' }}>Q{current+1}.</span>
          <ReactMarkdown
            components={{ code: ({children}) => <code style={{background:'#0d1117',padding:'2px 6px',borderRadius:'4px',fontFamily:'JetBrains Mono,monospace',fontSize:'0.9em'}}>{children}</code>,
              pre: ({children}) => <pre style={{background:'#0d1117',border:'1px solid var(--border)',borderRadius:'8px',padding:'12px 16px',overflowX:'auto',fontSize:'0.85rem',lineHeight:1.7,margin:'0.75rem 0'}}>{children}</pre> }}>
            {q.question}
          </ReactMarkdown>
        </h2>

        {/* Options */}
        <div style={{ display:'flex',flexDirection:'column',gap:'0.75rem',marginBottom:'2rem' }}>
          {q.options.map((opt, idx) => {
            const isSelected = qAnswer.selectedOptions.includes(idx);
            return (
              <button key={idx} onClick={() => toggleOption(q.id, idx, q.type)}
                style={{ textAlign:'left',padding:'0.85rem 1.25rem',borderRadius:'10px',border:`2px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`, background: isSelected ? 'rgba(108,99,255,0.12)' : 'var(--surface)',color:'var(--text)',fontSize:'0.95rem',cursor:'pointer',transition:'all 0.15s',display:'flex',alignItems:'flex-start',gap:'0.75rem',lineHeight:1.6 }}>
                <span style={{ minWidth:28,height:28,borderRadius: q.type==='msq'?'5px':'50%',border:`2px solid ${isSelected?'var(--primary)':'var(--border)'}`, background: isSelected?'var(--primary)':'transparent',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,fontSize:'0.75rem',fontWeight:700,color:'#fff' }}>
                  {isSelected && (q.type==='msq' ? '✓' : '●')}
                </span>
                <ReactMarkdown
                  components={{ code: ({children}) => <code style={{background:'#0d1117',padding:'2px 6px',borderRadius:'4px',fontFamily:'JetBrains Mono,monospace',fontSize:'0.9em'}}>{children}</code>,
                    p: ({children}) => <span>{children}</span> }}>
                  {String.fromCharCode(65+idx) + '. ' + opt}
                </ReactMarkdown>
              </button>
            );
          })}
        </div>

        {/* Action buttons */}
        <div style={{ display:'flex',gap:'0.75rem',flexWrap:'wrap',justifyContent:'space-between',paddingBottom:'2rem' }}>
          <div style={{ display:'flex',gap:'0.75rem',flexWrap:'wrap' }}>
            <ActionBtn color="#f59e0b" onClick={() => { markQuestion(q.id, 'marked'); if(current < questions.length-1) setCurrent(c=>c+1); }}>
              🔖 Mark &amp; Next
            </ActionBtn>
            <ActionBtn color="#ef4444" onClick={() => { markQuestion(q.id, 'skipped'); if(current < questions.length-1) setCurrent(c=>c+1); }}>
              ⏭ Skip
            </ActionBtn>
          </div>
          <div style={{ display:'flex',gap:'0.75rem',flexWrap:'wrap' }}>
            <ActionBtn color="var(--border)" onClick={() => current > 0 && setCurrent(c=>c-1)} disabled={current===0}>
              ← Prev
            </ActionBtn>
            <ActionBtn color="var(--primary)" onClick={() => { markQuestion(q.id, qAnswer.selectedOptions.length>0 ? 'submitted' : 'skipped'); if(current < questions.length-1) setCurrent(c=>c+1); }}>
              Save &amp; Next →
            </ActionBtn>
          </div>
        </div>
      </div>
    </div>
  );
}

function ActionBtn({ color, onClick, children, disabled }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{ background:disabled?'var(--surface2)':color, color: color==='var(--border)'?'var(--text)':'#fff', border:`1px solid ${disabled?'var(--border)':color}`, borderRadius:'8px',padding:'0.55rem 1.25rem',fontWeight:600,fontSize:'0.88rem',cursor:disabled?'not-allowed':'pointer',opacity:disabled?0.5:1,transition:'opacity 0.15s' }}>
      {children}
    </button>
  );
}
