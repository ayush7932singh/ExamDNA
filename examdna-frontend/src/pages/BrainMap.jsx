import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function BrainMap() {
  const navigate = useNavigate()
  const canvasRef = useRef(null)
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/stats/summary')
      .then(res => { setStats(res.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const drawRadarChart = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const cx = canvas.width / 2
    const cy = canvas.height / 2
    const radius = 110

    const labels = ['Physics', 'Chemistry', 'Maths', 'Speed', 'Accuracy']
    const values = [
      stats.physicsScore || 0,
      stats.chemistryScore || 0,
      stats.mathsScore || 0,
      Math.min((stats.totalAttempts * 10) + 15, 100), // Dummy speed for now
      stats.avgScore || 0,
    ].map(v => Math.max(v, 15)) // Min 15 for visual consistency

    const total = labels.length
    const angleStep = (Math.PI * 2) / total

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Grid circles
    for (let i = 1; i <= 5; i++) {
      ctx.beginPath()
      for (let j = 0; j < total; j++) {
        const angle = j * angleStep - Math.PI / 2
        const r = (radius * i) / 5
        const x = cx + r * Math.cos(angle)
        const y = cy + r * Math.sin(angle)
        j === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.strokeStyle = 'rgba(255,255,255,0.08)'
      ctx.lineWidth = 1
      ctx.stroke()
    }

    // Axis lines
    for (let j = 0; j < total; j++) {
      const angle = j * angleStep - Math.PI / 2
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle))
      ctx.strokeStyle = 'rgba(255,255,255,0.1)'
      ctx.lineWidth = 1
      ctx.stroke()
    }

    // Data polygon
    ctx.beginPath()
    for (let j = 0; j < total; j++) {
      const angle = j * angleStep - Math.PI / 2
      const r = (radius * values[j]) / 100
      const x = cx + r * Math.cos(angle)
      const y = cy + r * Math.sin(angle)
      j === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.fillStyle = 'rgba(99,102,241,0.25)'
    ctx.fill()
    ctx.strokeStyle = '#818cf8'
    ctx.lineWidth = 2
    ctx.stroke()

    // Dots
    for (let j = 0; j < total; j++) {
      const angle = j * angleStep - Math.PI / 2
      const r = (radius * values[j]) / 100
      const x = cx + r * Math.cos(angle)
      const y = cy + r * Math.sin(angle)
      ctx.beginPath()
      ctx.arc(x, y, 4, 0, Math.PI * 2)
      ctx.fillStyle = '#6366f1'
      ctx.fill()
    }

    // Labels
    ctx.font = '600 11px "Space Mono", monospace'
    ctx.fillStyle = '#94a3b8'
    ctx.textAlign = 'center'
    for (let j = 0; j < total; j++) {
      const angle = j * angleStep - Math.PI / 2
      const r = radius + 25
      const x = cx + r * Math.cos(angle)
      const y = cy + r * Math.sin(angle) + 4
      ctx.fillText(labels[j], x, y - 8)
      ctx.fillStyle = '#818cf8'
      ctx.fillText(`${values[j]}%`, x, y + 6)
      ctx.fillStyle = '#94a3b8'
    }
  }, [stats])

  useEffect(() => {
    if (!stats) return
    drawRadarChart()
  }, [stats, drawRadarChart])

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

  const glassStyle = {
    background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(12px)',
    border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px'
  }

  if (loading) return (
    <div style={{ ...pageStyle, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>🧠</div>
        <p style={{ color: '#6366f1', fontWeight: '500' }}>Analyzing your Brain Map...</p>
      </div>
    </div>
  )

  return (
    <div style={pageStyle}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Mono:wght@700&display=swap" rel="stylesheet" />
      <nav style={navStyle}>
        <span style={{ fontFamily: "'Space Mono',monospace", fontSize: '15px', fontWeight: '700' }}>
          Exam<span style={{ color: '#818cf8' }}>DNA</span>
          <span style={{ color: '#475569', fontWeight: '400', marginLeft: '8px', fontSize: '13px' }}>— Brain Map</span>
        </span>
        <button onClick={() => navigate('/dashboard')} style={{
          background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
          color: '#64748b', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px'
        }}>← Dashboard</button>
      </nav>

      <div style={{ maxWidth: '850px', margin: '0 auto', padding: '32px 24px' }}>

        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <p style={{ fontSize: '12px', color: '#6366f1', fontWeight: '600', letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 6px' }}>Performance Radar</p>
          <h1 style={{ fontSize: '30px', fontWeight: '700', margin: 0 }}>Brain Map Analysis 📊</h1>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px', marginBottom: '24px' }}>
          
          {/* Radar Chart Card */}
          <div style={{ ...glassStyle, padding: '32px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#94a3b8', marginBottom: '24px', textAlign: 'center', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              🧠 Strength & Weakness Radar
            </h3>
            {stats?.totalAttempts > 0 ? (
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <canvas ref={canvasRef} width={320} height={320} />
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>📡</div>
                <p style={{ fontSize: '14px', color: '#475569' }}>No data yet. Complete a quiz first to unlock your Brain Map!</p>
              </div>
            )}
          </div>

          {/* Quick Stats Grid */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              { label: 'Overall Efficiency', value: `${stats?.avgScore || 0}%`, icon: '🎯', color: '#6366f1' },
              { label: 'Total Questions', value: stats?.totalSolved || 0, icon: '✅', color: '#06b6d4' },
              { label: 'Study Streak', value: `${stats?.totalAttempts || 0}d`, icon: '🔥', color: '#f59e0b' },
              { label: 'Peak Score', value: `${stats?.bestScore || 0}%`, icon: '🏆', color: '#8b5cf6' },
            ].map((s, i) => (
              <div key={i} style={{ ...glassStyle, padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: `${s.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>{s.icon}</div>
                <div>
                  <div style={{ fontSize: '11px', color: '#475569', marginBottom: '2px', textTransform: 'uppercase' }}>{s.label}</div>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: s.color, fontFamily: "'Space Mono',monospace" }}>{s.value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed Insights */}
        <div style={{ ...glassStyle, padding: '24px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '600', color: '#cbd5e1', marginBottom: '16px' }}>AI-Powered Insights 🤖</h3>
          <div style={{ display: 'flex', gap: '12px' }}>
            <div style={{ flex: 1, padding: '16px', background: 'rgba(99,102,241,0.08)', borderRadius: '14px', border: '1px solid rgba(99,102,241,0.15)' }}>
              <p style={{ fontSize: '12px', color: '#818cf8', fontWeight: '700', marginBottom: '6px' }}>TOP STRENGTH</p>
              <p style={{ fontSize: '14px', color: '#c7d2fe', margin: 0 }}>
                {stats?.physicsScore >= Math.max(stats?.chemistryScore || 0, stats?.mathsScore || 0) ? 'Physics is your strongest subject. Great conceptual clarity!' : 
                 stats?.chemistryScore >= stats?.mathsScore ? 'Chemistry is your strong suit. Use it to boost your overall score.' : 
                 'Your logical reasoning in Maths is excellent. Keep maintaining it.'}
              </p>
            </div>
            <div style={{ flex: 1, padding: '16px', background: 'rgba(239,68,68,0.08)', borderRadius: '14px', border: '1px solid rgba(239,68,68,0.15)' }}>
              <p style={{ fontSize: '12px', color: '#f87171', fontWeight: '700', marginBottom: '6px' }}>CRITICAL AREA</p>
              <p style={{ fontSize: '14px', color: '#fca5a5', margin: 0 }}>
                {stats?.mathsScore <= Math.min(stats?.physicsScore || 100, stats?.chemistryScore || 100) ? 'Need to improve speed on complex Maths problems.' : 
                 stats?.chemistryScore <= stats?.physicsScore ? 'Revise organic reactions and Chemistry formulae.' : 
                 'Practice more Physics numericals to strengthen your score.'}
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}