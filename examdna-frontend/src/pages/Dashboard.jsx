/**
 * @license
 * Copyright (c) 2024 ExamDNA. All rights reserved.
 * This code is the property of ExamDNA. Unauthorized copying,
 * distribution, or modification is strictly prohibited.
 */
import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import api from '../api'

export default function Dashboard({ user, onLogout }) {
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [time, setTime] = useState(new Date())
  const [spacedCount, setSpacedCount] = useState(0)

  useEffect(() => {
    api.get('/api/stats/summary').then(res => setStats(res.data)).catch(() => { })
    api.get('/api/analytics/spaced-review').then(res => setSpacedCount(res.data.dueCount)).catch(() => { })
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const greeting = time.getHours() < 12 ? 'Good Morning' : time.getHours() < 17 ? 'Good Afternoon' : 'Good Evening'

  const scoreColor = (s) => s >= 70 ? '#22c55e' : s >= 40 ? '#f59e0b' : '#ef4444'

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0a1a 0%, #0d1117 50%, #0a0a1a 100%)',
      fontFamily: "'DM Sans', sans-serif",
      color: '#e2e8f0'
    }}>

      {/* Google Font */}
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet" />

      {/* Animated bg dots */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 0
      }}>
        {[...Array(6)].map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            width: `${[400, 300, 500, 250, 350, 280][i]}px`,
            height: `${[400, 300, 500, 250, 350, 280][i]}px`,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${['#6366f120', '#8b5cf615', '#06b6d418', '#a78bfa12', '#3b82f615', '#ec489910'][i]} 0%, transparent 70%)`,
            top: `${['-10%', '60%', '-5%', '40%', '80%', '20%'][i]}`,
            left: `${['60%', '-5%', '10%', '70%', '50%', '-10%'][i]}`,
            animation: `float${i} ${[8, 12, 10, 14, 9, 11][i]}s ease-in-out infinite`,
          }} />
        ))}
      </div>

      <style>{`
        @keyframes float0 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(-20px,30px)} }
        @keyframes float1 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(30px,-20px)} }
        @keyframes float2 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(-15px,-25px)} }
        @keyframes float3 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(25px,15px)} }
        @keyframes float4 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(-30px,10px)} }
        @keyframes float5 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(20px,-30px)} }
        @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse-ring { 0%{transform:scale(1);opacity:0.8} 100%{transform:scale(1.4);opacity:0} }
        .card-hover { transition: transform 0.2s ease, box-shadow 0.2s ease; cursor: pointer; }
        .card-hover:hover { transform: translateY(-4px); box-shadow: 0 20px 40px rgba(0,0,0,0.4) !important; }
        .glass { background: rgba(255,255,255,0.04); backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,0.08); }
        .action-btn { transition: all 0.2s ease; cursor: pointer; }
        .action-btn:hover { transform: translateY(-3px) scale(1.02); }
        .action-btn:active { transform: scale(0.98); }
      `}</style>

      {/* NAVBAR */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(10,10,26,0.8)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        padding: '0 24px', height: '64px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '10px',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '18px', fontWeight: '700', color: 'white', fontFamily: "'Space Mono', monospace"
          }}>E</div>
          <span style={{ fontFamily: "'Space Mono', monospace", fontSize: '16px', fontWeight: '700' }}>
            Exam<span style={{ color: '#818cf8' }}>DNA</span>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            fontFamily: "'Space Mono', monospace", fontSize: '13px',
            color: '#64748b', padding: '6px 12px',
            background: 'rgba(255,255,255,0.04)', borderRadius: '8px',
            border: '1px solid rgba(255,255,255,0.06)'
          }}>
            {time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
          </div>
          <div 
            onClick={() => navigate('/profile')}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '6px 12px', borderRadius: '10px',
              background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)',
              cursor: 'pointer'
            }}
          >
            {user?.profilePic ? (
              <img 
                src={user.profilePic} 
                alt="Profile"
                style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }}
              />
            ) : (
              <div style={{
                width: '28px', height: '28px', borderRadius: '50%',
                background: 'linear-gradient(135deg, #6366f1, #a78bfa)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '12px', fontWeight: '700', color: 'white'
              }}>{user.name[0]}</div>
            )}
            <span style={{ fontSize: '13px', fontWeight: '500', color: '#c7d2fe' }}>{user.name}</span>
          </div>
          <button onClick={onLogout} style={{
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
            color: '#fca5a5', padding: '6px 14px', borderRadius: '8px',
            fontSize: '13px', fontWeight: '500', cursor: 'pointer', transition: 'all 0.2s'
          }}
            onMouseEnter={e => e.target.style.background = 'rgba(239,68,68,0.2)'}
            onMouseLeave={e => e.target.style.background = 'rgba(239,68,68,0.1)'}
          >Logout</button>
        </div>
      </nav>

      <div style={{ position: 'relative', zIndex: 1, maxWidth: '1100px', margin: '0 auto', padding: '32px 24px' }}>

        {/* HERO GREETING */}
        <div style={{
          animation: 'fadeUp 0.6s ease forwards',
          marginBottom: '32px'
        }}>
          <p style={{ fontSize: '13px', color: '#6366f1', fontWeight: '600', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '6px' }}>
            {greeting} ☀️
          </p>
          <h1 style={{ fontSize: '32px', fontWeight: '700', margin: '0 0 4px', lineHeight: 1.2 }}>
            {user.name.split(' ')[0]}, ready to <span style={{
              background: 'linear-gradient(90deg, #6366f1, #a78bfa, #06b6d4)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              backgroundSize: '200%', animation: 'shimmer 3s linear infinite'
            }}>dominate</span> today?
          </h1>
          <p style={{ fontSize: '14px', color: '#475569', marginTop: '4px' }}>
            Target: JEE 2027 — Keep pushing. Every question counts.
          </p>
        </div>

        {/* DIAGNOSTIC BANNER FOR NEW USERS */}
        {stats && stats.totalAttempts === 0 && (
          <div className="glass" style={{
            borderRadius: '20px', padding: '32px', marginBottom: '24px',
            background: 'linear-gradient(135deg, rgba(99,102,241,0.2) 0%, rgba(6,182,212,0.15) 100%)',
            border: '2px solid rgba(99,102,241,0.3)',
            animation: 'fadeUp 0.6s ease forwards',
            display: 'flex', alignItems: 'center', gap: '32px'
          }}>
            <div style={{ fontSize: '64px' }}>🧬</div>
            <div style={{ flex: 1 }}>
              <h2 style={{ fontSize: '24px', fontWeight: '700', margin: '0 0 8px' }}>Unlock Your Brain Map! 🧠</h2>
              <p style={{ fontSize: '15px', color: '#cbd5e1', margin: '0 0 20px', lineHeight: 1.5 }}>
                Your personal <b>Brain Map</b> is currently empty. Take the 30-question Diagnostic Test so AI can identify your strengths and weaknesses across all subjects.
              </p>
              <button onClick={() => navigate('/quiz')} style={{
                background: 'white', color: '#6366f1', border: 'none',
                padding: '12px 28px', borderRadius: '12px', fontSize: '15px',
                fontWeight: '700', cursor: 'pointer', transition: 'all 0.2s',
                boxShadow: '0 10px 20px rgba(99,102,241,0.2)'
              }}
                onMouseEnter={e => { e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = '0 15px 30px rgba(99,102,241,0.3)' }}
                onMouseLeave={e => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = '0 10px 20px rgba(99,102,241,0.2)' }}
              >
                Start Diagnostic Test 🚀
              </button>
            </div>
          </div>
        )}

        {/* SCORE BANNER */}
        <div className="glass" style={{
          borderRadius: '20px', padding: '28px 32px', marginBottom: '24px',
          background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(139,92,246,0.08) 100%)',
          border: '1px solid rgba(99,102,241,0.25)',
          animation: 'fadeUp 0.6s 0.1s ease both',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px'
        }}>
          <div>
            <p style={{ fontSize: '12px', color: '#818cf8', fontWeight: '600', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '4px' }}>Overall Performance</p>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
              <span style={{ fontSize: '52px', fontWeight: '700', fontFamily: "'Space Mono',monospace", color: '#a78bfa', lineHeight: 1 }}>
                {stats?.avgScore || 0}
              </span>
              <span style={{ fontSize: '24px', color: '#6366f1', fontWeight: '500' }}>%</span>
              <span style={{ fontSize: '13px', color: '#475569', marginLeft: '4px' }}>avg score</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            {[
              { label: 'Best Score', val: `${stats?.bestScore || 0}%`, color: '#22c55e' },
              { label: 'Attempts', val: stats?.totalAttempts || 0, color: '#f59e0b' },
              { label: 'Questions', val: stats?.totalSolved || 0, color: '#06b6d4' },
            ].map((s, i) => (
              <div key={i} style={{
                textAlign: 'center', padding: '12px 20px',
                background: 'rgba(255,255,255,0.04)', borderRadius: '14px',
                border: '1px solid rgba(255,255,255,0.06)'
              }}>
                <div style={{ fontSize: '22px', fontWeight: '700', color: s.color, fontFamily: "'Space Mono',monospace" }}>{s.val}</div>
                <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Progress ring */}
          <div style={{ position: 'relative', width: '80px', height: '80px' }}>
            <svg width="80" height="80" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(99,102,241,0.15)" strokeWidth="6" />
              <circle cx="40" cy="40" r="34" fill="none" stroke="#6366f1" strokeWidth="6"
                strokeDasharray={`${2 * Math.PI * 34}`}
                strokeDashoffset={`${2 * Math.PI * 34 * (1 - (stats?.avgScore || 0) / 100)}`}
                strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s ease' }} />
            </svg>
            <div style={{
              position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '13px', fontWeight: '700', fontFamily: "'Space Mono',monospace", color: '#818cf8'
            }}>{stats?.avgScore || 0}%</div>
          </div>
        </div>

        {/* QUICK ACTIONS */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '16px', marginBottom: '24px',
          animation: 'fadeUp 0.6s 0.2s ease both'
        }}>
          {[
            {
              title: 'Start Practice', desc: 'Adaptive AI-powered questions',
              icon: '🚀', grad: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
              glow: 'rgba(99,102,241,0.3)', onClick: () => navigate('/practice')
            },
            {
              title: 'Mock Test', desc: 'Full JEE simulation with timer',
              icon: '⚡', grad: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
              glow: 'rgba(124,58,237,0.3)', onClick: () => navigate('/mocktest')
            },
             {

               title: 'Leaderboard', desc: 'See top students ranking',
               icon: '🏆', grad: 'linear-gradient(135deg, #f59e0b 0%, #f97316 100%)',
               glow: 'rgba(245,158,11,0.3)', onClick: () => navigate('/leaderboard')
            },

            {
              title: 'Brain Map', desc: 'Your strength & weakness radar',
              icon: '🧠', grad: 'linear-gradient(135deg, #0891b2 0%, #06b6d4 100%)',
              glow: 'rgba(8,145,178,0.3)', onClick: () => navigate('/brainmap')
            },
            {
              title: 'AI Study Plan', desc: 'Personalized 7-day AI plan', icon: '📅', color: 'bg-green-600',
              grad: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
              glow: 'rgba(5,150,105,0.3)', onClick: () => navigate('/study-plan')
            },
            {
              title: 'For Parents', desc: 'Share progress with parents',
              icon: '👨‍👩‍👧', grad: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)',
              glow: 'rgba(236,72,153,0.3)', onClick: () => navigate('/parent')
            },
            {
              title: '3-Way Test', desc: 'Test concept in 3 different ways',
              icon: '🧠', grad: 'linear-gradient(135deg, #7c3aed 0%, #6366f1 100%)',
              glow: 'rgba(124,58,237,0.3)', onClick: () => navigate('/concept-test')
            },
            {
              title: 'Grade Predict', desc: 'AI se apna JEE/NEET percentile jaano',
              icon: '📈', grad: 'linear-gradient(135deg, #0891b2 0%, #06b6d4 100%)',
              glow: 'rgba(8,145,178,0.3)', onClick: () => navigate('/grade-prediction')
            },
          ].map((a, i) => (
            <div key={i} className="action-btn" onClick={a.onClick} style={{
              background: a.grad, borderRadius: '18px', padding: '24px',
              boxShadow: `0 8px 32px ${a.glow}`,
              position: 'relative', overflow: 'hidden'
            }}>
              <div style={{
                position: 'absolute', top: '-20px', right: '-20px',
                width: '100px', height: '100px', borderRadius: '50%',
                background: 'rgba(255,255,255,0.08)'
              }} />
              <div style={{ fontSize: '32px', marginBottom: '12px' }}>{a.icon}</div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', margin: '0 0 4px', color: 'white' }}>{a.title}</h3>
              <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', margin: 0 }}>{a.desc}</p>
              <div style={{
                marginTop: '16px', display: 'inline-flex', alignItems: 'center', gap: '4px',
                fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.9)'
              }}>Start now →</div>
            </div>
          ))}
        </div>

        {/* AI INSIGHTS & ANALYTICS CARDS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px', animation: 'fadeUp 0.6s 0.2s ease both' }}>
          {[
            { title: 'Error Fingerprint', icon: '🔍', desc: 'Identify your mistakes', path: '/error-fingerprint', color: '#ef4444' },
            { title: 'Spaced Review', icon: '🔄', desc: `${spacedCount} topics due today`, path: '/spaced-review', color: '#06b6d4', badge: spacedCount > 0 ? spacedCount : null },
            { title: 'Concept Web', icon: '🕸️', desc: 'Dependency mapping', path: '/concept-web', color: '#8b5cf6' },
            { title: 'Deep Analysis', icon: '📊', desc: 'Last test breakdown', path: '/exam-analysis', color: '#6366f1' },
          ].map((card, i) => (
            <div key={i} className="glass card-hover" onClick={() => navigate(card.path)} style={{
              borderRadius: '18px', padding: '20px', position: 'relative', overflow: 'hidden'
            }}>
              <div style={{ fontSize: '24px', marginBottom: '12px' }}>{card.icon}</div>
              <h4 style={{ fontSize: '14px', fontWeight: '700', margin: '0 0 4px', color: '#e2e8f0' }}>{card.title}</h4>
              <p style={{ fontSize: '11px', color: '#64748b', margin: 0 }}>{card.desc}</p>
              {card.badge && (
                <div style={{
                  position: 'absolute', top: '15px', right: '15px',
                  background: '#ef4444', color: 'white', fontSize: '10px',
                  fontWeight: 'bold', padding: '2px 6px', borderRadius: '10px',
                  boxShadow: '0 0 10px rgba(239,68,68,0.5)'
                }}>{card.badge}</div>
              )}
              <div style={{
                position: 'absolute', bottom: '-10px', right: '-10px',
                fontSize: '60px', opacity: 0.05, transform: 'rotate(-15deg)', color: card.color
              }}>{card.icon}</div>
            </div>
          ))}
        </div>

        {/* BOTTOM GRID */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', animation: 'fadeUp 0.6s 0.3s ease both' }}>

          {/* Recent Attempts */}
          <div className="glass" style={{ borderRadius: '18px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: '600', margin: 0, color: '#cbd5e1' }}>Recent Attempts</h3>
              <span style={{ fontSize: '11px', color: '#475569' }}>{stats?.totalAttempts || 0} total</span>
            </div>
            {stats?.recentAttempts?.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {stats.recentAttempts.slice(0, 4).map((a, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    padding: '10px 12px', borderRadius: '12px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.05)'
                  }}>
                    <div style={{
                      width: '40px', height: '40px', borderRadius: '10px',
                      background: `${scoreColor(a.score)}20`,
                      border: `1px solid ${scoreColor(a.score)}40`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '13px', fontWeight: '700', color: scoreColor(a.score),
                      fontFamily: "'Space Mono',monospace", flexShrink: 0
                    }}>{a.score}%</div>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontSize: '13px', fontWeight: '500', color: '#cbd5e1' }}>
                        {a.correctAnswers}/{a.totalQuestions} correct
                      </p>
                      <p style={{ margin: 0, fontSize: '11px', color: '#475569', marginTop: '2px' }}>
                        {new Date(a.attemptedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </p>
                    </div>
                    <div style={{
                      fontSize: '11px', padding: '3px 8px', borderRadius: '6px',
                      background: `${scoreColor(a.score)}15`,
                      color: scoreColor(a.score), fontWeight: '600'
                    }}>
                      {a.score >= 70 ? 'Excellent' : a.score >= 40 ? 'Good' : 'Try More'}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '32px 0' }}>
                <div style={{ fontSize: '36px', marginBottom: '8px' }}>📭</div>
                <p style={{ fontSize: '13px', color: '#475569', margin: 0 }}>No attempts yet</p>
                <button onClick={() => navigate('/quiz')} style={{
                  marginTop: '12px', background: 'rgba(99,102,241,0.2)',
                  border: '1px solid rgba(99,102,241,0.3)', color: '#a5b4fc',
                  padding: '8px 16px', borderRadius: '8px', fontSize: '12px',
                  fontWeight: '600', cursor: 'pointer'
                }}>Start First Quiz →</button>
              </div>
            )}
          </div>

          {/* Goals / Tips */}
          <div className="glass" style={{ borderRadius: '18px', padding: '24px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 16px', color: '#cbd5e1' }}>Today's Focus 🎯</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[
                { icon: '⚛️', subject: 'Physics', tip: 'Practice Newton\'s Laws', color: '#6366f1' },
                { icon: '🧪', subject: 'Chemistry', tip: 'Revise Organic reactions', color: '#8b5cf6' },
                { icon: '📐', subject: 'Maths', tip: 'Solve Calculus problems', color: '#06b6d4' },
              ].map((t, i) => (
                <div key={i} onClick={() => navigate('/practice', { state: { subject: t.subject } })} style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '12px', borderRadius: '12px', cursor: 'pointer',
                  background: `${t.color}10`,
                  border: `1px solid ${t.color}20`,
                  transition: 'all 0.2s'
                }}
                  onMouseEnter={e => e.currentTarget.style.background = `${t.color}20`}
                  onMouseLeave={e => e.currentTarget.style.background = `${t.color}10`}
                >
                  <span style={{ fontSize: '24px' }}>{t.icon}</span>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontSize: '12px', fontWeight: '600', color: t.color }}>{t.subject}</p>
                    <p style={{ margin: 0, fontSize: '12px', color: '#475569', marginTop: '1px' }}>{t.tip}</p>
                  </div>
                  <span style={{ fontSize: '16px', color: '#334155' }}>→</span>
                </div>
              ))}
            </div>

            {/* Motivational */}
            <div style={{
              marginTop: '16px', padding: '14px',
              background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(139,92,246,0.08))',
              borderRadius: '12px', border: '1px solid rgba(99,102,241,0.15)',
              textAlign: 'center'
            }}>
              <p style={{ fontSize: '12px', color: '#818cf8', fontStyle: 'italic', margin: 0, lineHeight: 1.5 }}>
                "Success is the sum of small efforts,<br />repeated day in and day out."
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}