import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function Profile({ user, onUpdate }) {
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [streak, setStreak] = useState(null)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    name: user?.name || '',
    targetExam: user?.role || 'JEE',
    bio: user?.bio || 'JEE/NEET Aspirant | AI-Powered Learner',
    profilePic: user?.profilePic || ''
  })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    Promise.all([
      api.get('/api/stats/summary'),
      api.get('/api/leaderboard/streak/me')
    ]).then(([statsRes, streakRes]) => {
      setStats(statsRes.data)
      setStreak(streakRes.data)
    }).catch(() => {})
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      // Local update — data is persisted in localStorage
      const updatedUser = { 
        ...user, 
        name: form.name, 
        role: form.targetExam,
        bio: form.bio,
        profilePic: form.profilePic 
      }
      localStorage.setItem('user', JSON.stringify(updatedUser))
      if (onUpdate) onUpdate(updatedUser)
      setSaved(true)
      setEditing(false)
      setTimeout(() => setSaved(false), 3000)
    } catch {
      alert('Save nahi hua!')
    }
    setSaving(false)
  }

  const statCards = [
    { label: 'Quiz Attempts', value: stats?.totalAttempts || 0, icon: '📝', color: '#6366f1' },
    { label: 'Avg Score', value: `${stats?.avgScore || 0}%`, icon: '🎯', color: '#8b5cf6' },
    { label: 'Best Score', value: `${stats?.bestScore || 0}%`, icon: '🏆', color: '#f59e0b' },
    { label: 'Questions Done', value: stats?.totalSolved || 0, icon: '✅', color: '#10b981' },
    { label: 'Current Streak', value: `${streak?.currentStreak || 0} 🔥`, icon: '🔥', color: '#ef4444' },
    { label: 'Best Streak', value: `${streak?.longestStreak || 0} days`, icon: '⚡', color: '#06b6d4' },
  ]

  const level = stats?.avgScore >= 80 ? { name: 'Expert', color: '#f59e0b', icon: '🥇' }
    : stats?.avgScore >= 60 ? { name: 'Advanced', color: '#8b5cf6', icon: '🥈' }
    : stats?.avgScore >= 40 ? { name: 'Intermediate', color: '#06b6d4', icon: '🥉' }
    : { name: 'Beginner', color: '#64748b', icon: '🌱' }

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
          <span style={{ color: '#475569', fontWeight: '400', marginLeft: '8px', fontSize: '13px' }}>— Profile</span>
        </span>
        <button onClick={() => navigate('/dashboard')} style={{
          background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
          color: '#64748b', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px'
        }}>← Dashboard</button>
      </nav>

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '32px 24px' }}>

        {/* Profile Card */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.08))',
          border: '1px solid rgba(99,102,241,0.25)', borderRadius: '24px',
          padding: '32px', marginBottom: '24px',
          display: 'flex', alignItems: 'flex-start', gap: '24px', flexWrap: 'wrap'
        }}>
          {/* Avatar */}
          <div style={{ position: 'relative' }}>
            {user?.profilePic ? (
              <img 
                src={user.profilePic} 
                alt="Profile"
                style={{
                  width: '88px', height: '88px', borderRadius: '50%',
                  objectFit: 'cover', border: '3px solid rgba(99,102,241,0.4)'
                }}
              />
            ) : (
              <div style={{
                width: '88px', height: '88px', borderRadius: '50%',
                background: 'linear-gradient(135deg, #6366f1, #a78bfa)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '36px', fontWeight: '700', color: 'white',
                border: '3px solid rgba(99,102,241,0.4)'
              }}>{user?.name?.[0] || 'U'}</div>
            )}
            <div style={{
              position: 'absolute', bottom: 0, right: 0,
              background: level.color, borderRadius: '50%',
              width: '28px', height: '28px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '14px', border: '2px solid #0a0a1a'
            }}>{level.icon}</div>
          </div>

          {/* Info */}
          <div style={{ flex: 1 }}>
            {editing ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <input
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="Your name"
                  style={{
                    background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(99,102,241,0.3)',
                    color: '#e2e8f0', padding: '10px 16px', borderRadius: '10px',
                    fontSize: '16px', fontWeight: '600', outline: 'none', width: '100%',
                    boxSizing: 'border-box'
                  }}
                />
                <input
                  value={form.profilePic}
                  onChange={e => setForm(f => ({ ...f, profilePic: e.target.value }))}
                  placeholder="Profile Picture URL (e.g. https://...)"
                  style={{
                    background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(99,102,241,0.3)',
                    color: '#e2e8f0', padding: '10px 16px', borderRadius: '10px',
                    fontSize: '14px', outline: 'none', width: '100%',
                    boxSizing: 'border-box'
                  }}
                />
                <textarea
                  value={form.bio}
                  onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
                  placeholder="Tell us about yourself..."
                  rows="3"
                  style={{
                    background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(99,102,241,0.3)',
                    color: '#e2e8f0', padding: '10px 16px', borderRadius: '10px',
                    fontSize: '14px', outline: 'none', width: '100%',
                    boxSizing: 'border-box', resize: 'none'
                  }}
                />
                <select
                  value={form.targetExam}
                  onChange={e => setForm(f => ({ ...f, targetExam: e.target.value }))}
                  style={{
                    background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(99,102,241,0.3)',
                    color: '#e2e8f0', padding: '10px 16px', borderRadius: '10px',
                    fontSize: '14px', outline: 'none', width: '200px'
                  }}
                >
                  <option value="JEE">JEE</option>
                  <option value="NEET">NEET</option>
                </select>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button onClick={handleSave} disabled={saving} style={{
                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    border: 'none', color: 'white', padding: '8px 20px',
                    borderRadius: '10px', fontSize: '13px', fontWeight: '600', cursor: 'pointer'
                  }}>{saving ? 'Saving...' : 'Save ✓'}</button>
                  <button onClick={() => setEditing(false)} style={{
                    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                    color: '#64748b', padding: '8px 20px', borderRadius: '10px',
                    fontSize: '13px', cursor: 'pointer'
                  }}>Cancel</button>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
                  <h1 style={{ fontSize: '24px', fontWeight: '700', margin: 0 }}>{user?.name}</h1>
                  <span style={{
                    fontSize: '11px', padding: '3px 10px', borderRadius: '6px',
                    background: `${level.color}20`, color: level.color,
                    border: `1px solid ${level.color}30`, fontWeight: '600'
                  }}>{level.icon} {level.name}</span>
                </div>
                <p style={{ fontSize: '13px', color: '#475569', margin: '0 0 4px' }}>{user?.email}</p>
                <p style={{ fontSize: '14px', color: '#cbd5e1', margin: '8px 0', fontStyle: 'italic', maxWidth: '400px' }}>
                  "{user?.bio || 'JEE/NEET Aspirant | AI-Powered Learner'}"
                </p>
                <p style={{ fontSize: '13px', color: '#6366f1', margin: '12px 0 16px', fontWeight: '500' }}>
                  🎯 Target: {user?.role || 'JEE'} 2027
                </p>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button onClick={() => setEditing(true)} style={{
                    background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)',
                    color: '#a5b4fc', padding: '8px 18px', borderRadius: '10px',
                    fontSize: '13px', fontWeight: '600', cursor: 'pointer'
                  }}>✏️ Edit Profile</button>
                  <button onClick={() => navigate('/leaderboard')} style={{
                    background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)',
                    color: '#fbbf24', padding: '8px 18px', borderRadius: '10px',
                    fontSize: '13px', fontWeight: '600', cursor: 'pointer'
                  }}>🏆 Leaderboard</button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Saved Toast */}
        {saved && (
          <div style={{
            position: 'fixed', top: '80px', right: '24px',
            background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)',
            color: '#86efac', padding: '12px 20px', borderRadius: '12px',
            fontSize: '14px', fontWeight: '500', zIndex: 1000
          }}>✅ Profile saved!</div>
        )}

        {/* Stats Grid */}
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '13px', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 14px' }}>
            📊 Your Stats
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
            {statCards.map((s, i) => (
              <div key={i} style={{
                background: 'rgba(255,255,255,0.04)', border: `1px solid ${s.color}20`,
                borderRadius: '16px', padding: '18px',
                display: 'flex', flexDirection: 'column', gap: '6px'
              }}>
                <span style={{ fontSize: '24px' }}>{s.icon}</span>
                <span style={{ fontSize: '22px', fontWeight: '700', color: s.color, fontFamily: "'Space Mono',monospace" }}>
                  {s.value}
                </span>
                <span style={{ fontSize: '11px', color: '#475569' }}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Attempts */}
        {stats?.recentAttempts?.length > 0 && (
          <div style={{
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '18px', padding: '20px', marginBottom: '24px'
          }}>
            <h3 style={{ fontSize: '13px', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 14px' }}>
              📋 Recent Attempts
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {stats.recentAttempts.map((a, i) => {
                const color = a.score >= 70 ? '#22c55e' : a.score >= 40 ? '#f59e0b' : '#ef4444'
                return (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    padding: '10px 14px', borderRadius: '12px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.05)'
                  }}>
                    <div style={{
                      width: '42px', height: '42px', borderRadius: '10px', flexShrink: 0,
                      background: `${color}15`, border: `1px solid ${color}30`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '13px', fontWeight: '700', color,
                      fontFamily: "'Space Mono',monospace"
                    }}>{a.score}%</div>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontSize: '13px', fontWeight: '500', color: '#cbd5e1' }}>
                        {a.correctAnswers}/{a.totalQuestions} correct
                      </p>
                      <p style={{ margin: 0, fontSize: '11px', color: '#475569', marginTop: '2px' }}>
                        {new Date(a.attemptedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                    <span style={{
                      fontSize: '11px', padding: '3px 10px', borderRadius: '6px',
                      background: `${color}15`, color, fontWeight: '600'
                    }}>
                      {a.score >= 70 ? '🔥 Excellent' : a.score >= 40 ? '👍 Good' : '💪 Keep Going'}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {[
            { title: 'Start Practice', icon: '🚀', path: '/practice', color: '#6366f1' },
            { title: 'Brain Map', icon: '🧠', path: '/brainmap', color: '#06b6d4' },
            { title: 'Study Plan', icon: '📅', path: '/study-plan', color: '#10b981' },
            { title: 'Leaderboard', icon: '🏆', path: '/leaderboard', color: '#f59e0b' },
          ].map((a, i) => (
            <div key={i} onClick={() => navigate(a.path)} style={{
              padding: '16px 20px', borderRadius: '14px', cursor: 'pointer',
              background: `${a.color}10`, border: `1px solid ${a.color}20`,
              display: 'flex', alignItems: 'center', gap: '12px',
              transition: 'all 0.2s'
            }}
              onMouseEnter={e => e.currentTarget.style.background = `${a.color}20`}
              onMouseLeave={e => e.currentTarget.style.background = `${a.color}10`}
            >
              <span style={{ fontSize: '22px' }}>{a.icon}</span>
              <span style={{ fontSize: '14px', fontWeight: '600', color: a.color }}>{a.title}</span>
              <span style={{ marginLeft: 'auto', color: '#334155' }}>→</span>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}