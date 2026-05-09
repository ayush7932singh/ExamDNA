import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function ParentDashboard({ parent, onLogout }) {
  const navigate = useNavigate()
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/parent/student-report')
      .then(res => { setReport(res.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const scoreColor = s => s >= 70 ? '#22c55e' : s >= 40 ? '#f59e0b' : '#ef4444'

  const level = report?.avgScore >= 80 ? { name: 'Expert', icon: '🥇', color: '#f59e0b' }
    : report?.avgScore >= 60 ? { name: 'Advanced', icon: '🥈', color: '#8b5cf6' }
    : report?.avgScore >= 40 ? { name: 'Intermediate', icon: '🥉', color: '#06b6d4' }
    : { name: 'Beginner', icon: '🌱', color: '#64748b' }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0a1a 0%, #0d1117 100%)',
      color: '#e2e8f0', fontFamily: "'DM Sans', sans-serif"
    }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Mono:wght@700&display=swap" rel="stylesheet" />

      {/* Navbar */}
      <nav style={{
        background: 'rgba(10,10,26,0.9)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        padding: '0 24px', height: '64px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '10px',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '16px', fontWeight: '700', color: 'white',
            fontFamily: "'Space Mono',monospace"
          }}>E</div>
          <span style={{ fontFamily: "'Space Mono',monospace", fontSize: '15px', fontWeight: '700' }}>
            Exam<span style={{ color: '#818cf8' }}>DNA</span>
            <span style={{ color: '#475569', fontWeight: '400', fontSize: '12px', marginLeft: '8px' }}>
              Parent Dashboard
            </span>
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '13px', color: '#64748b' }}>👤 {parent?.name}</span>
          <button onClick={onLogout} style={{
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
            color: '#fca5a5', padding: '6px 14px', borderRadius: '8px',
            fontSize: '13px', cursor: 'pointer'
          }}>Logout</button>
        </div>
      </nav>

      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '32px 24px' }}>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px', color: '#475569' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏳</div>
            <p>Loading report...</p>
          </div>
        ) : !report ? (
          <div style={{ textAlign: 'center', padding: '80px', color: '#475569' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>❌</div>
            <p>Could not load report. Please check the backend.</p>
          </div>
        ) : (
          <>
            {/* Student Profile Card */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.08))',
              border: '1px solid rgba(99,102,241,0.25)', borderRadius: '24px',
              padding: '28px 32px', marginBottom: '24px',
              display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap'
            }}>
              <div style={{
                width: '72px', height: '72px', borderRadius: '50%',
                background: 'linear-gradient(135deg, #6366f1, #a78bfa)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '28px', fontWeight: '700', color: 'white', flexShrink: 0
              }}>{report.studentName[0]}</div>

              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                  <h2 style={{ fontSize: '22px', fontWeight: '700', margin: 0 }}>{report.studentName}</h2>
                  <span style={{
                    fontSize: '11px', padding: '3px 10px', borderRadius: '6px',
                    background: `${level.color}20`, color: level.color,
                    border: `1px solid ${level.color}30`, fontWeight: '600'
                  }}>{level.icon} {level.name}</span>
                </div>
                <p style={{ fontSize: '13px', color: '#475569', margin: '0 0 4px' }}>{report.studentEmail}</p>
                <p style={{ fontSize: '13px', color: '#6366f1', margin: 0, fontWeight: '500' }}>
                  🎯 Target: {report.targetExam} 2027
                </p>
              </div>

              {/* Performance Ring */}
              <div style={{ position: 'relative', width: '80px', height: '80px' }}>
                <svg width="80" height="80" style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(99,102,241,0.15)" strokeWidth="6" />
                  <circle cx="40" cy="40" r="34" fill="none" stroke="#6366f1" strokeWidth="6"
                    strokeDasharray={`${2 * Math.PI * 34}`}
                    strokeDashoffset={`${2 * Math.PI * 34 * (1 - report.avgScore / 100)}`}
                    strokeLinecap="round" />
                </svg>
                <div style={{
                  position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center'
                }}>
                  <span style={{ fontSize: '16px', fontWeight: '700', color: '#818cf8', fontFamily: "'Space Mono',monospace", lineHeight: 1 }}>
                    {report.avgScore}%
                  </span>
                  <span style={{ fontSize: '9px', color: '#475569' }}>avg</span>
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px', marginBottom: '24px' }}>
              {[
                { label: 'Quiz Attempts', value: report.totalAttempts, icon: '📝', color: '#6366f1' },
                { label: 'Avg Score', value: `${report.avgScore}%`, icon: '🎯', color: '#8b5cf6' },
                { label: 'Best Score', value: `${report.bestScore}%`, icon: '🏆', color: '#f59e0b' },
                { label: 'Questions Done', value: report.totalSolved, icon: '✅', color: '#10b981' },
                { label: 'Current Streak', value: `${report.currentStreak} 🔥`, icon: '🔥', color: '#ef4444' },
                { label: 'Best Streak', value: `${report.longestStreak} days`, icon: '⚡', color: '#06b6d4' },
              ].map((s, i) => (
                <div key={i} style={{
                  background: 'rgba(255,255,255,0.04)', border: `1px solid ${s.color}20`,
                  borderRadius: '16px', padding: '18px 20px',
                }}>
                  <div style={{ fontSize: '22px', marginBottom: '8px' }}>{s.icon}</div>
                  <div style={{ fontSize: '22px', fontWeight: '700', color: s.color, fontFamily: "'Space Mono',monospace" }}>
                    {s.value}
                  </div>
                  <div style={{ fontSize: '12px', color: '#475569', marginTop: '3px' }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Performance Analysis */}
            <div style={{
              background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '18px', padding: '24px', marginBottom: '24px'
            }}>
              <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 16px' }}>
                📊 Performance Analysis
              </h3>
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                {[
                  { label: 'Consistency', value: report.totalAttempts >= 10 ? 'Good' : 'Needs more practice', color: report.totalAttempts >= 10 ? '#22c55e' : '#f59e0b', icon: '📈' },
                  { label: 'Score Level', value: report.avgScore >= 60 ? 'Above Average' : report.avgScore >= 40 ? 'Average' : 'Below Average', color: report.avgScore >= 60 ? '#22c55e' : report.avgScore >= 40 ? '#f59e0b' : '#ef4444', icon: '🎯' },
                  { label: 'Streak', value: report.currentStreak >= 7 ? 'Excellent habit' : report.currentStreak >= 3 ? 'Good habit' : 'Needs consistency', color: report.currentStreak >= 7 ? '#22c55e' : report.currentStreak >= 3 ? '#f59e0b' : '#ef4444', icon: '🔥' },
                ].map((a, i) => (
                  <div key={i} style={{
                    flex: 1, minWidth: '180px', padding: '14px 18px', borderRadius: '12px',
                    background: `${a.color}10`, border: `1px solid ${a.color}20`
                  }}>
                    <div style={{ fontSize: '20px', marginBottom: '6px' }}>{a.icon}</div>
                    <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '3px' }}>{a.label}</div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: a.color }}>{a.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Attempts */}
            {report.recentAttempts?.length > 0 && (
              <div style={{
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '18px', padding: '24px'
              }}>
                <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 16px' }}>
                  📋 Recent Quiz Attempts
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {report.recentAttempts.map((a, i) => (
                    <div key={i} style={{
                      display: 'flex', alignItems: 'center', gap: '14px',
                      padding: '12px 16px', borderRadius: '12px',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.05)'
                    }}>
                      <div style={{
                        width: '44px', height: '44px', borderRadius: '10px', flexShrink: 0,
                        background: `${scoreColor(a.score)}15`,
                        border: `1px solid ${scoreColor(a.score)}30`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '13px', fontWeight: '700', color: scoreColor(a.score),
                        fontFamily: "'Space Mono',monospace"
                      }}>{a.score}%</div>
                      <div style={{ flex: 1 }}>
                        <p style={{ margin: 0, fontSize: '14px', fontWeight: '500', color: '#cbd5e1' }}>
                          {a.correctAnswers}/{a.totalQuestions} questions correct
                        </p>
                        <p style={{ margin: 0, fontSize: '12px', color: '#475569', marginTop: '2px' }}>
                          {new Date(a.attemptedAt).toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'short', year: 'numeric',
                            hour: '2-digit', minute: '2-digit'
                          })}
                        </p>
                      </div>
                      <span style={{
                        fontSize: '12px', padding: '4px 12px', borderRadius: '8px',
                        background: `${scoreColor(a.score)}15`, color: scoreColor(a.score),
                        fontWeight: '600'
                      }}>
                        {a.score >= 70 ? '🔥 Excellent' : a.score >= 40 ? '👍 Good' : '💪 Improving'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}