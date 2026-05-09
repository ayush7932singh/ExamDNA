import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function Login({ onLogin }) {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/api/auth/login', {
        email: form.email.trim(),
        password: form.password
      })
      const data = res.data
      if (data.token) {
        localStorage.setItem('token', data.token)
        localStorage.setItem('user', JSON.stringify(data))
        onLogin(data)
      } else {
        setError('Incorrect email or password!')
      }
    } catch (err) {
      setError('Cannot connect to server — please start the backend!')
    }
    setLoading(false)
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0a1a 0%, #0d1117 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
      fontFamily: "'DM Sans', sans-serif"
    }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Mono:wght@700&display=swap" rel="stylesheet" />

      <div style={{
        background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '28px', padding: '48px', width: '100%', maxWidth: '440px',
        backdropFilter: 'blur(12px)', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{ 
            width: '64px', height: '64px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            borderRadius: '16px', margin: '0 auto 20px', display: 'flex', alignItems: 'center', 
            justifyContent: 'center', fontSize: '28px', boxShadow: '0 10px 20px rgba(99,102,241,0.3)'
          }}>🚀</div>
          <h1 style={{ fontFamily: "'Space Mono',monospace", fontSize: '28px', fontWeight: '700', color: '#e2e8f0', margin: '0 0 8px' }}>
            Exam<span style={{ color: '#818cf8' }}>DNA</span>
          </h1>
          <p style={{ fontSize: '15px', color: '#64748b', margin: 0 }}>AI-Powered Adaptive Learning</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '13px', fontWeight: '600', color: '#94a3b8', marginLeft: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email Address</label>
            <input
              type="email"
              placeholder="name@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              style={inputStyle}
              required
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '13px', fontWeight: '600', color: '#94a3b8', marginLeft: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              style={inputStyle}
              required
            />
          </div>

          {error && (
            <div style={{
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
              color: '#fca5a5', padding: '12px 16px', borderRadius: '12px', fontSize: '14px',
              display: 'flex', alignItems: 'center', gap: '8px'
            }}>
              <span>❌</span> {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              background: 'linear-gradient(135deg, #6366f1, #a855f7)',
              border: 'none', color: 'white', padding: '16px',
              borderRadius: '14px', fontSize: '16px', fontWeight: '700',
              cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1,
              transition: 'all 0.3s ease', boxShadow: '0 8px 20px rgba(99,102,241,0.25)',
              marginTop: '10px'
            }}
          >
            {loading ? 'Logging in...' : 'Enter Dashboard'}
          </button>
        </form>

        <div style={{ marginTop: '32px', textAlign: 'center', fontSize: '15px', color: '#64748b' }}>
          New student?{' '}
          <span onClick={() => navigate('/register')} style={{ color: '#818cf8', cursor: 'pointer', fontWeight: '600', textDecoration: 'underline' }}>
            Register here
          </span>
        </div>

        <div style={{ marginTop: '24px', pt: '24px', borderTop: '1px solid rgba(255,255,255,0.06)', textAlign: 'center' }}>
          <p style={{ fontSize: '13px', color: '#475569', margin: 0 }}>
            Are you a parent?{' '}
            <span onClick={() => navigate('/parent')} style={{ color: '#818cf8', fontWeight: '700', cursor: 'pointer' }}>
              Parent Access →
            </span>
          </p>
        </div>
      </div>
    </div>
  )
}

const inputStyle = {
  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
  color: '#e2e8f0', padding: '14px 18px', borderRadius: '14px',
  fontSize: '15px', outline: 'none', width: '100%', boxSizing: 'border-box',
  transition: 'all 0.2s ease'
}