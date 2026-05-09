/**
 * @license
 * Copyright (c) 2024 ExamDNA. All rights reserved.
 */
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

const subjectColor = (subject) => ({
  Physics: '#06b6d4', Chemistry: '#8b5cf6', Maths: '#f59e0b'
}[subject] || '#6366f1')

const intervalLabel = (days) =>
  days === 3 ? { text: 'Due Soon', color: '#ef4444' } :
  days === 7 ? { text: 'This Week', color: '#f59e0b' } :
  { text: 'Monthly', color: '#22c55e' }

export default function SpacedReview() {
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/analytics/spaced-review')
      .then(res => { setData(res.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const pageStyle = {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0a0a1a 0%, #0d1117 100%)',
    color: '#e2e8f0', fontFamily: "'DM Sans', sans-serif"
  }
  const glass = {
    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '18px'
  }

  if (loading) return (
    <div style={{ ...pageStyle, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔄</div>
        <p style={{ color: '#6366f1' }}>Loading your review schedule...</p>
      </div>
    </div>
  )

  const topics = data?.topics || []
  const dueCount = data?.dueCount || 0

  return (
    <div style={pageStyle}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Mono:wght@700&display=swap" rel="stylesheet" />

      {/* Navbar */}
      <nav style={{
        background: 'rgba(10,10,26,0.9)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        padding: '0 24px', height: '60px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
      }}>
        <span style={{ fontFamily: "'Space Mono',monospace", fontSize: '15px', fontWeight: '700' }}>
          Exam<span style={{ color: '#818cf8' }}>DNA</span>
          <span style={{ color: '#475569', fontWeight: '400', marginLeft: '8px', fontSize: '13px' }}>— Spaced Review</span>
        </span>
        <button onClick={() => navigate('/dashboard')} style={{
          background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
          color: '#64748b', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px'
        }}>← Dashboard</button>
      </nav>

      <div style={{ maxWidth: '850px', margin: '0 auto', padding: '32px 24px' }}>

        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <p style={{ fontSize: '12px', color: '#06b6d4', fontWeight: '600', letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 6px' }}>Spaced Repetition</p>
          <h1 style={{ fontSize: '30px', fontWeight: '700', margin: '0 0 8px' }}>Review Schedule 🔄</h1>
          <p style={{ fontSize: '14px', color: '#475569', margin: 0 }}>
            Topics you got wrong are automatically scheduled for review after 3, 7, and 14 days. This maximises retention.
          </p>
        </div>

        {/* Due Today Banner */}
        {dueCount > 0 && (
          <div style={{
            borderRadius: '18px', padding: '24px 28px', marginBottom: '24px',
            background: 'linear-gradient(135deg, rgba(239,68,68,0.15), rgba(239,68,68,0.05))',
            border: '2px solid rgba(239,68,68,0.3)',
            display: 'flex', alignItems: 'center', gap: '20px'
          }}>
            <div style={{ fontSize: '48px' }}>⏰</div>
            <div style={{ flex: 1 }}>
              <h2 style={{ fontSize: '20px', fontWeight: '700', margin: '0 0 6px', color: '#fca5a5' }}>
                {dueCount} Topic{dueCount > 1 ? 's' : ''} Due for Review Today!
              </h2>
              <p style={{ fontSize: '14px', color: '#94a3b8', margin: '0 0 14px' }}>
                Don't let these topics fade from memory. Review now to lock them in!
              </p>
              <button onClick={() => navigate('/practice')} style={{
                background: '#ef4444', color: 'white', border: 'none',
                padding: '10px 22px', borderRadius: '10px', fontSize: '14px',
                fontWeight: '700', cursor: 'pointer'
              }}>Start Review Session 🚀</button>
            </div>
          </div>
        )}

        {/* Explanation */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '14px', marginBottom: '28px' }}>
          {[
            { day: '3 Days', desc: 'First review after wrong answer', color: '#ef4444', icon: '🔴' },
            { day: '7 Days', desc: 'Still struggling — weekly review', color: '#f59e0b', icon: '🟡' },
            { day: '14 Days', desc: 'Improving — bi-weekly check', color: '#22c55e', icon: '🟢' },
          ].map((s, i) => (
            <div key={i} style={{
              ...glass, padding: '18px',
              borderTop: `3px solid ${s.color}`
            }}>
              <div style={{ fontSize: '22px', marginBottom: '8px' }}>{s.icon}</div>
              <div style={{ fontSize: '16px', fontWeight: '700', color: s.color, fontFamily: "'Space Mono',monospace", marginBottom: '4px' }}>{s.day}</div>
              <div style={{ fontSize: '12px', color: '#64748b', lineHeight: 1.4 }}>{s.desc}</div>
            </div>
          ))}
        </div>

        {/* Topics List */}
        <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 16px' }}>
          {dueCount > 0 ? `📌 Topics Due Now (${dueCount})` : '📅 Upcoming Reviews'}
        </h3>

        {topics.length === 0 ? (
          <div style={{ ...glass, padding: '60px', textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎉</div>
            <h3 style={{ fontSize: '18px', fontWeight: '600', margin: '0 0 8px' }}>You're All Caught Up!</h3>
            <p style={{ fontSize: '14px', color: '#475569', margin: '0 0 20px' }}>No topics are due for review today. Complete more quizzes to build your review schedule.</p>
            <button onClick={() => navigate('/quiz')} style={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none',
              color: 'white', padding: '12px 24px', borderRadius: '12px', cursor: 'pointer',
              fontSize: '14px', fontWeight: '600'
            }}>Start Diagnostic Test</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {topics.map((t, i) => {
              const color = subjectColor(t.subject)
              const badge = intervalLabel(t.intervalDays)
              return (
                <div key={i} style={{
                  ...glass, padding: '18px 22px',
                  display: 'flex', alignItems: 'center', gap: '16px',
                  transition: 'all 0.2s'
                }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.07)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                >
                  <div style={{
                    width: '48px', height: '48px', borderRadius: '12px', flexShrink: 0,
                    background: `${color}15`, border: `1px solid ${color}30`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px'
                  }}>
                    {t.subject === 'Physics' ? '⚛️' : t.subject === 'Chemistry' ? '🧪' : '📐'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '15px', fontWeight: '700', color: '#e2e8f0', marginBottom: '3px' }}>{t.topic}</div>
                    <div style={{ fontSize: '12px', color: '#475569' }}>
                      <span style={{ color, fontWeight: '600' }}>{t.subject}</span>
                      {' · '}Reviewed {t.repetitionCount}x
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{
                      fontSize: '11px', padding: '4px 10px', borderRadius: '8px',
                      background: `${badge.color}20`, color: badge.color, fontWeight: '600',
                      display: 'block', marginBottom: '6px'
                    }}>{badge.text}</span>
                    <button onClick={() => navigate('/practice', { state: { subject: t.subject } })} style={{
                      background: `${color}15`, border: `1px solid ${color}30`,
                      color, padding: '5px 12px', borderRadius: '6px', cursor: 'pointer',
                      fontSize: '12px', fontWeight: '600'
                    }}>Review →</button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
