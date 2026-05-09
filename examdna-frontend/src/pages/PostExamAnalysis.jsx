/**
 * @license
 * Copyright (c) 2024 ExamDNA. All rights reserved.
 */
import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function PostExamAnalysis() {
  const navigate = useNavigate()
  const canvasRef = useRef(null)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/analytics/post-exam/latest')
      .then(res => { setData(res.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  // Draw subject bar chart on canvas
  useEffect(() => {
    if (!data || !canvasRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const breakdown = data.subjectBreakdown || {}
    const subjects = Object.keys(breakdown)
    if (subjects.length === 0) return

    const W = canvas.width, H = canvas.height
    ctx.clearRect(0, 0, W, H)

    const colors = { Physics: '#06b6d4', Chemistry: '#8b5cf6', Maths: '#f59e0b' }
    const barW = 60, gap = 40
    const startX = (W - (subjects.length * (barW + gap) - gap)) / 2

    subjects.forEach((sub, i) => {
      const val = breakdown[sub]
      const barH = (val / 100) * (H - 60)
      const x = startX + i * (barW + gap)
      const y = H - 30 - barH
      const color = colors[sub] || '#6366f1'

      // Bar
      const grad = ctx.createLinearGradient(x, y, x, H - 30)
      grad.addColorStop(0, color)
      grad.addColorStop(1, color + '44')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.roundRect(x, y, barW, barH, [6, 6, 0, 0])
      ctx.fill()

      // Value label
      ctx.fillStyle = '#e2e8f0'
      ctx.font = 'bold 14px Space Mono, monospace'
      ctx.textAlign = 'center'
      ctx.fillText(`${val}%`, x + barW / 2, y - 8)

      // Subject label
      ctx.fillStyle = '#64748b'
      ctx.font = '11px DM Sans, sans-serif'
      ctx.fillText(sub, x + barW / 2, H - 10)
    })
  }, [data])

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
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>📊</div>
        <p style={{ color: '#6366f1' }}>Generating your exam analysis...</p>
      </div>
    </div>
  )

  if (!data || data.message === 'No attempts yet') return (
    <div style={{ ...pageStyle, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center', maxWidth: '400px' }}>
        <div style={{ fontSize: '64px', marginBottom: '16px' }}>📭</div>
        <h2 style={{ fontSize: '24px', fontWeight: '700', margin: '0 0 8px' }}>No Exam Data Yet</h2>
        <p style={{ color: '#475569', marginBottom: '20px' }}>Complete your first diagnostic test to see detailed analysis.</p>
        <button onClick={() => navigate('/quiz')} style={{
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none',
          color: 'white', padding: '12px 24px', borderRadius: '12px', cursor: 'pointer',
          fontSize: '15px', fontWeight: '600'
        }}>Start Diagnostic Test 🚀</button>
      </div>
    </div>
  )

  const trendIcon = data.trend === 'improving' ? '📈' : data.trend === 'declining' ? '📉' : '➡️'
  const trendColor = data.trend === 'improving' ? '#22c55e' : data.trend === 'declining' ? '#ef4444' : '#f59e0b'
  const scoreColor = data.score >= 70 ? '#22c55e' : data.score >= 40 ? '#f59e0b' : '#ef4444'

  return (
    <div style={pageStyle}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Mono:wght@700&display=swap" rel="stylesheet" />

      <nav style={{
        background: 'rgba(10,10,26,0.9)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        padding: '0 24px', height: '60px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
      }}>
        <span style={{ fontFamily: "'Space Mono',monospace", fontSize: '15px', fontWeight: '700' }}>
          Exam<span style={{ color: '#818cf8' }}>DNA</span>
          <span style={{ color: '#475569', fontWeight: '400', marginLeft: '8px', fontSize: '13px' }}>— Exam Analysis</span>
        </span>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={() => navigate('/quiz')} style={{
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none',
            color: 'white', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600'
          }}>🔄 Retake Test</button>
          <button onClick={() => navigate('/dashboard')} style={{
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
            color: '#64748b', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px'
          }}>← Dashboard</button>
        </div>
      </nav>

      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 24px' }}>

        {/* Header */}
        <div style={{ marginBottom: '28px' }}>
          <p style={{ fontSize: '12px', color: '#818cf8', fontWeight: '600', letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 6px' }}>Latest Test</p>
          <h1 style={{ fontSize: '28px', fontWeight: '700', margin: '0 0 4px' }}>Post-Exam Deep Analysis 📊</h1>
          <p style={{ fontSize: '13px', color: '#475569', margin: 0 }}>
            {data.attemptedAt ? new Date(data.attemptedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : ''}
            {data.subject ? ` · ${data.subject} Test` : ''}
          </p>
        </div>

        {/* Top Score Card */}
        <div style={{
          borderRadius: '20px', padding: '28px 32px', marginBottom: '24px',
          background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.08))',
          border: '1px solid rgba(99,102,241,0.25)',
          display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '72px', fontWeight: '700', fontFamily: "'Space Mono',monospace", color: scoreColor, lineHeight: 1 }}>
              {data.score}
            </div>
            <div style={{ fontSize: '16px', color: '#6366f1', fontWeight: '600' }}>/ 100</div>
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '22px', fontWeight: '700', margin: '0 0 6px', color: '#e2e8f0' }}>
              {data.performanceLevel}
            </h2>
            <p style={{ fontSize: '14px', color: '#475569', margin: '0 0 14px' }}>
              {data.correctAnswers} out of {data.totalQuestions} questions correct · {data.accuracy}% accuracy
            </p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{
                fontSize: '12px', padding: '4px 12px', borderRadius: '8px',
                background: `${trendColor}20`, color: trendColor, fontWeight: '600',
                border: `1px solid ${trendColor}30`
              }}>{trendIcon} {data.trend === 'stable' ? 'Stable' : `${data.trend.charAt(0).toUpperCase() + data.trend.slice(1)} by ${data.trendValue}pts`}</span>
              {data.weakestSubject && data.weakestSubject !== 'N/A' && (
                <span style={{
                  fontSize: '12px', padding: '4px 12px', borderRadius: '8px',
                  background: 'rgba(239,68,68,0.1)', color: '#fca5a5', fontWeight: '600',
                  border: '1px solid rgba(239,68,68,0.2)'
                }}>⚠️ Weakest: {data.weakestSubject}</span>
              )}
            </div>
          </div>
        </div>

        {/* Grid: Chart + Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '20px', marginBottom: '24px' }}>

          {/* Subject Breakdown Chart */}
          {Object.keys(data.subjectBreakdown || {}).length > 0 && (
            <div style={{ ...glass, padding: '24px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 20px' }}>
                📊 Subject Breakdown
              </h3>
              <canvas ref={canvasRef} width={360} height={200} style={{ width: '100%', height: '200px' }} />
            </div>
          )}

          {/* Recent Score Trend */}
          <div style={{ ...glass, padding: '24px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 16px' }}>
              📈 Score History
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {(data.recentScores || []).map((s, i) => {
                const c = s >= 70 ? '#22c55e' : s >= 40 ? '#f59e0b' : '#ef4444'
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '11px', color: '#475569', width: '40px' }}>
                      {i === 0 ? 'Latest' : `-${i}`}
                    </span>
                    <div style={{ flex: 1, height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px' }}>
                      <div style={{ height: '8px', borderRadius: '4px', background: c, width: `${s}%`, transition: 'width 1s ease' }} />
                    </div>
                    <span style={{ fontSize: '12px', fontWeight: '700', color: c, fontFamily: "'Space Mono',monospace", width: '35px', textAlign: 'right' }}>{s}%</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Focus Recommendations */}
        <div style={{ ...glass, padding: '24px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 16px' }}>
            🎯 AI Focus Recommendations
          </h3>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {[
              {
                icon: '💪',
                title: 'Focus Area',
                desc: `${data.weakestSubject || 'Revise all subjects'} needs the most attention based on your last test.`,
                color: '#ef4444'
              },
              {
                icon: '🔄',
                title: 'Review Scheduled',
                desc: 'Wrong topics from this test have been added to your Spaced Review queue automatically.',
                color: '#06b6d4'
              },
              {
                icon: '📅',
                title: 'Next Step',
                desc: data.score >= 60
                  ? 'Great performance! Try a harder test or move to the next chapter.'
                  : 'Go to your Study Plan to get a 7-day personalized recovery plan.',
                color: '#8b5cf6'
              }
            ].map((r, i) => (
              <div key={i} style={{
                flex: 1, minWidth: '220px', padding: '16px',
                background: `${r.color}08`, borderRadius: '14px',
                border: `1px solid ${r.color}20`
              }}>
                <div style={{ fontSize: '22px', marginBottom: '8px' }}>{r.icon}</div>
                <div style={{ fontSize: '13px', fontWeight: '600', color: r.color, marginBottom: '5px' }}>{r.title}</div>
                <div style={{ fontSize: '13px', color: '#64748b', lineHeight: 1.5 }}>{r.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '12px', marginTop: '20px', flexWrap: 'wrap' }}>
          <button onClick={() => navigate('/spaced-review')} style={{
            flex: 1, padding: '14px',
            background: 'rgba(6,182,212,0.15)', border: '1px solid rgba(6,182,212,0.3)',
            color: '#06b6d4', borderRadius: '12px', fontSize: '14px', fontWeight: '600', cursor: 'pointer'
          }}>🔄 View Spaced Review Schedule</button>
          <button onClick={() => navigate('/error-fingerprint')} style={{
            flex: 1, padding: '14px',
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
            color: '#fca5a5', borderRadius: '12px', fontSize: '14px', fontWeight: '600', cursor: 'pointer'
          }}>🔍 View Error Fingerprint</button>
          <button onClick={() => navigate('/study-plan')} style={{
            flex: 1, padding: '14px',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none',
            color: 'white', borderRadius: '12px', fontSize: '14px', fontWeight: '600', cursor: 'pointer'
          }}>📅 Generate Study Plan</button>
        </div>
      </div>
    </div>
  )
}
