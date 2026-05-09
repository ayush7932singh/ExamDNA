import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import aiApi from '../aiApi'

export default function StudyPlan({ user }) {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    weak_subjects: [],
    target_exam: 'JEE',
    days_left: 365,
    avg_score: 0
  })
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(false)

  const subjects = ['Physics', 'Chemistry', 'Maths', 'Biology']

  const toggleSubject = (s) => {
    setForm(f => ({
      ...f,
      weak_subjects: f.weak_subjects.includes(s)
        ? f.weak_subjects.filter(x => x !== s)
        : [...f.weak_subjects, s]
    }))
  }

  const generatePlan = async () => {
    if (form.weak_subjects.length === 0) {
      alert('Please select at least one weak subject!')
      return
    }
    setLoading(true)
    setPlan(null)
    try {
      const res = await aiApi.post('/api/ai/study-plan', { 
        name: user?.name || 'Student', 
        ...form 
      })
      const data = res.data
      setPlan(data)
    } catch {
      alert('Could not connect to AI service. Please check your AI URL configuration.')
    }
    setLoading(false)
  }

  const dayColors = ['#6366f1', '#8b5cf6', '#06b6d4', '#f59e0b', '#10b981', '#ef4444', '#a78bfa']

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
        padding: '0 24px', height: '60px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
      }}>
        <span style={{ fontFamily: "'Space Mono',monospace", fontSize: '15px', fontWeight: '700' }}>
          Exam<span style={{ color: '#818cf8' }}>DNA</span>
          <span style={{ color: '#475569', fontWeight: '400', marginLeft: '8px', fontSize: '13px' }}>— AI Study Plan</span>
        </span>
        <button onClick={() => navigate('/dashboard')} style={{
          background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
          color: '#64748b', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px'
        }}>← Dashboard</button>
      </nav>

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '32px 24px' }}>

        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <p style={{ fontSize: '12px', color: '#6366f1', fontWeight: '600', letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 6px' }}>AI Powered</p>
          <h1 style={{ fontSize: '28px', fontWeight: '700', margin: '0 0 6px' }}>
            Personalized Study Plan 📅
          </h1>
          <p style={{ fontSize: '14px', color: '#475569', margin: 0 }}>
            Fill in your details — AI will generate a 7-day study plan
          </p>
        </div>

        {/* Form Card */}
        <div style={{
          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '20px', padding: '28px', marginBottom: '24px'
        }}>

          {/* Target Exam */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ fontSize: '13px', fontWeight: '600', color: '#94a3b8', display: 'block', marginBottom: '10px' }}>
              🎯 Target Exam
            </label>
            <div style={{ display: 'flex', gap: '10px' }}>
              {['JEE', 'NEET'].map(exam => (
                <button key={exam} onClick={() => setForm(f => ({ ...f, target_exam: exam }))}
                  style={{
                    padding: '10px 24px', borderRadius: '10px', fontSize: '14px', fontWeight: '600', cursor: 'pointer',
                    background: form.target_exam === exam ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'rgba(255,255,255,0.05)',
                    border: form.target_exam === exam ? 'none' : '1px solid rgba(255,255,255,0.08)',
                    color: form.target_exam === exam ? 'white' : '#64748b'
                  }}>
                  {exam}
                </button>
              ))}
            </div>
          </div>

          {/* Weak Subjects */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ fontSize: '13px', fontWeight: '600', color: '#94a3b8', display: 'block', marginBottom: '10px' }}>
              ⚠️ Weak Subjects (you can select multiple)
            </label>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {subjects.map((s, i) => {
                const selected = form.weak_subjects.includes(s)
                const colors = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981']
                return (
                  <button key={s} onClick={() => toggleSubject(s)} style={{
                    padding: '10px 20px', borderRadius: '10px', fontSize: '13px',
                    fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s',
                    background: selected ? `${colors[i]}25` : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${selected ? colors[i] : 'rgba(255,255,255,0.08)'}`,
                    color: selected ? colors[i] : '#64748b'
                  }}>
                    {['⚛️', '🧪', '📐', '🔬'][i]} {s}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Days Left + Avg Score */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
            <div>
              <label style={{ fontSize: '13px', fontWeight: '600', color: '#94a3b8', display: 'block', marginBottom: '10px' }}>
                📅 Days Left for Exam
              </label>
              <input
                type="number"
                value={form.days_left}
                onChange={e => setForm(f => ({ ...f, days_left: parseInt(e.target.value) || 0 }))}
                style={{
                  width: '100%', padding: '12px 16px', borderRadius: '10px',
                  background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                  color: '#e2e8f0', fontSize: '15px', fontWeight: '600',
                  outline: 'none', boxSizing: 'border-box',
                  fontFamily: "'Space Mono',monospace"
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: '13px', fontWeight: '600', color: '#94a3b8', display: 'block', marginBottom: '10px' }}>
                📊 Current Avg Score (%)
              </label>
              <input
                type="number"
                min="0" max="100"
                value={form.avg_score}
                onChange={e => setForm(f => ({ ...f, avg_score: parseInt(e.target.value) || 0 }))}
                style={{
                  width: '100%', padding: '12px 16px', borderRadius: '10px',
                  background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                  color: '#e2e8f0', fontSize: '15px', fontWeight: '600',
                  outline: 'none', boxSizing: 'border-box',
                  fontFamily: "'Space Mono',monospace"
                }}
              />
            </div>
          </div>

          {/* Generate Button */}
          <button onClick={generatePlan} disabled={loading} style={{
            width: '100%', padding: '16px',
            background: loading ? 'rgba(99,102,241,0.3)' : 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            border: 'none', borderRadius: '14px', color: 'white',
            fontSize: '15px', fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s', letterSpacing: '0.02em'
          }}>
            {loading ? '🤖 Generating AI Plan...' : '✨ Generate AI Study Plan'}
          </button>
        </div>

        {/* Loading Animation */}
        {loading && (
          <div style={{
            textAlign: 'center', padding: '40px',
            background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.15)',
            borderRadius: '20px', marginBottom: '24px'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px', animation: 'spin 2s linear infinite', display: 'inline-block' }}>🤖</div>
            <p style={{ color: '#818cf8', fontSize: '15px', fontWeight: '500', margin: 0 }}>
              AI is building your personalized study plan...
            </p>
            <style>{`@keyframes spin { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }`}</style>
          </div>
        )}

        {/* Plan Result */}
        {plan && (
          <div>

            {/* Overview */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1))',
              border: '1px solid rgba(99,102,241,0.25)', borderRadius: '18px',
              padding: '24px', marginBottom: '20px'
            }}>
              <p style={{ fontSize: '12px', color: '#818cf8', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 8px' }}>
                📋 Plan Overview
              </p>
              <p style={{ fontSize: '15px', color: '#c7d2fe', lineHeight: 1.6, margin: '0 0 12px' }}>{plan.overview}</p>
              {plan.tip && (
                <div style={{
                  padding: '12px 16px', background: 'rgba(34,197,94,0.1)',
                  border: '1px solid rgba(34,197,94,0.2)', borderRadius: '10px'
                }}>
                  <p style={{ fontSize: '13px', color: '#4ade80', margin: 0 }}>💡 {plan.tip}</p>
                </div>
              )}
            </div>

            {/* 7 Day Plan */}
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#94a3b8', margin: '0 0 16px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              📅 7-Day Schedule
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
              {plan.daily_plan?.map((day, i) => (
                <div key={i} style={{
                  background: 'rgba(255,255,255,0.03)', border: `1px solid ${dayColors[i]}25`,
                  borderLeft: `3px solid ${dayColors[i]}`,
                  borderRadius: '14px', padding: '18px 20px',
                  display: 'flex', alignItems: 'flex-start', gap: '16px'
                }}>
                  <div style={{
                    width: '44px', height: '44px', borderRadius: '12px', flexShrink: 0,
                    background: `${dayColors[i]}20`, border: `1px solid ${dayColors[i]}30`,
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <span style={{ fontSize: '10px', color: dayColors[i], fontWeight: '700' }}>DAY</span>
                    <span style={{ fontSize: '16px', color: dayColors[i], fontWeight: '700', fontFamily: "'Space Mono',monospace", lineHeight: 1 }}>{day.day}</span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '14px', fontWeight: '700', color: '#e2e8f0' }}>{day.focus}</span>
                      <span style={{
                        fontSize: '11px', padding: '2px 8px', borderRadius: '6px',
                        background: `${dayColors[i]}15`, color: dayColors[i], fontWeight: '600'
                      }}>{day.duration}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {day.topics?.map((t, j) => (
                        <span key={j} style={{
                          fontSize: '12px', padding: '3px 10px', borderRadius: '6px',
                          background: 'rgba(255,255,255,0.05)', color: '#94a3b8',
                          border: '1px solid rgba(255,255,255,0.06)'
                        }}>📌 {t}</span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={generatePlan} style={{
                flex: 1, padding: '14px',
                background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)',
                color: '#a5b4fc', borderRadius: '12px', fontSize: '14px',
                fontWeight: '600', cursor: 'pointer'
              }}>🔄 Regenerate Plan</button>
              <button onClick={() => navigate('/quiz')} style={{
                flex: 1, padding: '14px',
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                border: 'none', color: 'white', borderRadius: '12px',
                fontSize: '14px', fontWeight: '600', cursor: 'pointer'
              }}>🚀 Start Studying Now</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}