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

const severityLabel = (rate) =>
  rate >= 70 ? { text: 'Critical', color: '#ef4444' } :
  rate >= 40 ? { text: 'High', color: '#f59e0b' } :
  { text: 'Moderate', color: '#22c55e' }

export default function ErrorFingerprint() {
  const navigate = useNavigate()
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/analytics/error-fingerprint')
      .then(res => { setData(res.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const pageStyle = {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0a0a1a 0%, #0d1117 100%)',
    color: '#e2e8f0', fontFamily: "'DM Sans', sans-serif"
  }
  const navStyle = {
    background: 'rgba(10,10,26,0.9)', backdropFilter: 'blur(20px)',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
    padding: '0 24px', height: '60px',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between'
  }
  const glass = {
    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '18px'
  }

  if (loading) return (
    <div style={{ ...pageStyle, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
        <p style={{ color: '#6366f1' }}>Analyzing your error patterns...</p>
      </div>
    </div>
  )

  return (
    <div style={pageStyle}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Mono:wght@700&display=swap" rel="stylesheet" />

      <nav style={navStyle}>
        <span style={{ fontFamily: "'Space Mono',monospace", fontSize: '15px', fontWeight: '700' }}>
          Exam<span style={{ color: '#818cf8' }}>DNA</span>
          <span style={{ color: '#475569', fontWeight: '400', marginLeft: '8px', fontSize: '13px' }}>— Error Fingerprint</span>
        </span>
        <button onClick={() => navigate('/dashboard')} style={{
          background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
          color: '#64748b', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px'
        }}>← Dashboard</button>
      </nav>

      <div style={{ maxWidth: '850px', margin: '0 auto', padding: '32px 24px' }}>

        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <p style={{ fontSize: '12px', color: '#ef4444', fontWeight: '600', letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 6px' }}>AI-Powered Analysis</p>
          <h1 style={{ fontSize: '30px', fontWeight: '700', margin: '0 0 8px' }}>Your Error Fingerprint 🔍</h1>
          <p style={{ fontSize: '14px', color: '#475569', margin: 0 }}>
            Unique error patterns built from your quiz history. These are the topics where you make the most mistakes.
          </p>
        </div>

        {/* Summary Cards */}
        {data.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '14px', marginBottom: '28px' }}>
            {[
              { label: 'Topics Tracked', value: data.length, icon: '📊', color: '#6366f1' },
              { label: 'Hardest Topic', value: data[0]?.topic || '—', icon: '🔥', color: '#ef4444' },
              { label: 'Avg Error Rate', value: `${Math.round(data.reduce((s, d) => s + d.errorRate, 0) / data.length)}%`, icon: '📉', color: '#f59e0b' },
            ].map((c, i) => (
              <div key={i} style={{ ...glass, padding: '20px' }}>
                <div style={{ fontSize: '24px', marginBottom: '8px' }}>{c.icon}</div>
                <div style={{ fontSize: '20px', fontWeight: '700', color: c.color, fontFamily: "'Space Mono',monospace", marginBottom: '4px', wordBreak: 'break-word' }}>{c.value}</div>
                <div style={{ fontSize: '12px', color: '#475569' }}>{c.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Error List */}
        {data.length === 0 ? (
          <div style={{ ...glass, padding: '60px', textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>✅</div>
            <h3 style={{ fontSize: '18px', fontWeight: '600', margin: '0 0 8px' }}>No Error Patterns Yet!</h3>
            <p style={{ fontSize: '14px', color: '#475569', margin: '0 0 20px' }}>Complete a few quizzes with wrong answers to build your error fingerprint.</p>
            <button onClick={() => navigate('/quiz')} style={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none',
              color: 'white', padding: '12px 24px', borderRadius: '12px', cursor: 'pointer',
              fontSize: '14px', fontWeight: '600'
            }}>Start Diagnostic Test 🚀</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {data.map((item, i) => {
              const severity = severityLabel(item.errorRate)
              const color = subjectColor(item.subject)
              return (
                <div key={i} style={{
                  ...glass,
                  padding: '20px 24px',
                  borderLeft: `4px solid ${severity.color}`,
                  transition: 'transform 0.2s'
                }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateX(4px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'translateX(0)'}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
                        background: `${color}20`, border: `1px solid ${color}40`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '16px', fontWeight: '700', color,
                        fontFamily: "'Space Mono',monospace"
                      }}>#{i + 1}</div>
                      <div>
                        <div style={{ fontSize: '15px', fontWeight: '700', color: '#e2e8f0' }}>{item.topic}</div>
                        <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
                          <span style={{ color, fontWeight: '600' }}>{item.subject}</span>
                          {item.subtopic && <span> · {item.subtopic}</span>}
                        </div>
                      </div>
                    </div>
                    <span style={{
                      fontSize: '11px', padding: '4px 12px', borderRadius: '8px',
                      background: `${severity.color}20`, color: severity.color, fontWeight: '700',
                      border: `1px solid ${severity.color}30`
                    }}>{severity.text} Risk</span>
                  </div>

                  {/* Progress bar */}
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '12px', color: '#64748b' }}>Error Rate</span>
                      <span style={{ fontSize: '13px', fontWeight: '700', color: severity.color, fontFamily: "'Space Mono',monospace" }}>{item.errorRate}%</span>
                    </div>
                    <div style={{ height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '3px' }}>
                      <div style={{
                        height: '6px', borderRadius: '3px',
                        background: `linear-gradient(90deg, ${severity.color}, ${severity.color}88)`,
                        width: `${item.errorRate}%`, transition: 'width 1s ease'
                      }} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '12px', color: '#475569' }}>
                      ❌ {item.wrongCount} wrong out of {item.totalAttempts} attempts
                    </span>
                    <button onClick={() => navigate('/practice', { state: { subject: item.subject } })} style={{
                      background: `${color}15`, border: `1px solid ${color}30`,
                      color, padding: '6px 14px', borderRadius: '8px', cursor: 'pointer',
                      fontSize: '12px', fontWeight: '600'
                    }}>Practice Now →</button>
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
