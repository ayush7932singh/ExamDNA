import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function Leaderboard() {
  const navigate = useNavigate()
  const [board, setBoard] = useState([])
  const [streak, setStreak] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/api/leaderboard/top'),
      api.get('/api/leaderboard/streak/me')
    ]).then(([boardRes, streakRes]) => {
      setBoard(boardRes.data)
      setStreak(streakRes.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const medals = ['🥇', '🥈', '🥉']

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
          <span style={{ color: '#475569', fontWeight: '400', marginLeft: '8px', fontSize: '13px' }}>— Leaderboard</span>
        </span>
        <button onClick={() => navigate('/dashboard')} style={{
          background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
          color: '#64748b', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px'
        }}>← Dashboard</button>
      </nav>

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '32px 24px' }}>

        {/* Header */}
        <div style={{ marginBottom: '28px' }}>
          <p style={{ fontSize: '12px', color: '#6366f1', fontWeight: '600', letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 6px' }}>
            Compete & Win
          </p>
          <h1 style={{ fontSize: '28px', fontWeight: '700', margin: 0 }}>
            Leaderboard 🏆
          </h1>
        </div>

        {/* Streak Card */}
        {streak && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(245,158,11,0.15), rgba(239,68,68,0.1))',
            border: '1px solid rgba(245,158,11,0.25)', borderRadius: '18px',
            padding: '20px 24px', marginBottom: '24px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px'
          }}>
            <div>
              <p style={{ fontSize: '12px', color: '#fbbf24', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 4px' }}>
                Your Streak
              </p>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                <span style={{ fontSize: '48px', fontWeight: '700', color: '#f59e0b', fontFamily: "'Space Mono',monospace", lineHeight: 1 }}>
                  {streak.currentStreak}
                </span>
                <span style={{ fontSize: '18px', color: '#fbbf24' }}>🔥</span>
                <span style={{ fontSize: '14px', color: '#78716c' }}>days</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '16px' }}>
              <div style={{
                textAlign: 'center', padding: '12px 20px',
                background: 'rgba(255,255,255,0.05)', borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.06)'
              }}>
                <div style={{ fontSize: '20px', fontWeight: '700', color: '#fbbf24', fontFamily: "'Space Mono',monospace" }}>
                  {streak.currentStreak}
                </div>
                <div style={{ fontSize: '11px', color: '#78716c', marginTop: '2px' }}>Current</div>
              </div>
              <div style={{
                textAlign: 'center', padding: '12px 20px',
                background: 'rgba(255,255,255,0.05)', borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.06)'
              }}>
                <div style={{ fontSize: '20px', fontWeight: '700', color: '#f97316', fontFamily: "'Space Mono',monospace" }}>
                  {streak.longestStreak}
                </div>
                <div style={{ fontSize: '11px', color: '#78716c', marginTop: '2px' }}>Best</div>
              </div>
            </div>
          </div>
        )}

        {/* Leaderboard Table */}
        <div style={{
          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '18px', overflow: 'hidden'
        }}>
          <div style={{
            padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center'
          }}>
            <h3 style={{ fontSize: '14px', fontWeight: '600', margin: 0, color: '#94a3b8' }}>
              Top Students
            </h3>
            <span style={{ fontSize: '12px', color: '#334155' }}>{board.length} students</span>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '48px', color: '#475569' }}>
              <div style={{ fontSize: '36px', marginBottom: '12px' }}>⏳</div>
              <p>Loading leaderboard...</p>
            </div>
          ) : board.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px', color: '#475569' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>🏆</div>
              <p style={{ fontSize: '14px', margin: 0 }}>Koi data nahi — pehle quiz do!</p>
              <button onClick={() => navigate('/practice')} style={{
                marginTop: '16px', background: 'rgba(99,102,241,0.2)',
                border: '1px solid rgba(99,102,241,0.3)', color: '#a5b4fc',
                padding: '8px 20px', borderRadius: '10px', fontSize: '13px',
                fontWeight: '600', cursor: 'pointer'
              }}>Start Quiz →</button>
            </div>
          ) : (
            <div>
              {board.map((entry, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: '16px',
                  padding: '16px 24px',
                  borderBottom: i < board.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                  background: i === 0 ? 'rgba(245,158,11,0.06)' : 'transparent',
                  transition: 'background 0.2s'
                }}>
                  {/* Rank */}
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: i < 3 ? '20px' : '14px', fontWeight: '700',
                    background: i < 3 ? 'transparent' : 'rgba(255,255,255,0.05)',
                    color: '#64748b', fontFamily: "'Space Mono',monospace"
                  }}>
                    {i < 3 ? medals[i] : `#${i + 1}`}
                  </div>

                  {/* Avatar */}
                  <div style={{
                    width: '40px', height: '40px', borderRadius: '50%', flexShrink: 0,
                    background: `linear-gradient(135deg, ${['#6366f1', '#8b5cf6', '#06b6d4', '#f59e0b', '#10b981'][i % 5]}, ${['#8b5cf6', '#a855f7', '#0891b2', '#d97706', '#059669'][i % 5]})`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '16px', fontWeight: '700', color: 'white'
                  }}>
                    {entry.name[0]}
                  </div>

                  {/* Name + Info */}
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontSize: '14px', fontWeight: '600', color: '#e2e8f0' }}>
                      {entry.name}
                    </p>
                    <p style={{ margin: 0, fontSize: '12px', color: '#475569', marginTop: '2px' }}>
                      {entry.totalAttempts} attempts · {entry.currentStreak}🔥 streak
                    </p>
                  </div>

                  {/* Score */}
                  <div style={{
                    textAlign: 'right', padding: '8px 14px', borderRadius: '10px',
                    background: entry.avgScore >= 70 ? 'rgba(34,197,94,0.1)' :
                                entry.avgScore >= 40 ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)',
                    border: `1px solid ${entry.avgScore >= 70 ? 'rgba(34,197,94,0.2)' :
                              entry.avgScore >= 40 ? 'rgba(245,158,11,0.2)' : 'rgba(239,68,68,0.2)'}`
                  }}>
                    <div style={{
                      fontSize: '18px', fontWeight: '700', fontFamily: "'Space Mono',monospace",
                      color: entry.avgScore >= 70 ? '#22c55e' : entry.avgScore >= 40 ? '#f59e0b' : '#ef4444'
                    }}>{entry.avgScore}%</div>
                    <div style={{ fontSize: '10px', color: '#475569', marginTop: '1px' }}>avg score</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* CTA */}
        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <button onClick={() => navigate('/practice')} style={{
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            border: 'none', color: 'white', padding: '14px 32px',
            borderRadius: '14px', fontSize: '14px', fontWeight: '700', cursor: 'pointer'
          }}>
            🚀 Practice Now to Climb Ranks
          </button>
        </div>

      </div>
    </div>
  )
}