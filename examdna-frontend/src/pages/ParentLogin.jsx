import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function ParentLogin({ onLogin }) {
  const navigate = useNavigate()
  const [isRegister, setIsRegister] = useState(false)
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '', studentEmail: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    setLoading(true)
    setError('')
    try {
      const endpoint = isRegister ? '/api/parent/register' : '/api/parent/login'
      const res = await api.post(endpoint, form)
      const data = res.data
      if (res.status !== 200 && res.status !== 201) { setError(data.error || 'Error!'); setLoading(false); return }
      localStorage.setItem('parentToken', data.token)
      localStorage.setItem('parentUser', JSON.stringify(data))
      onLogin(data)
    } catch { setError('Server error!') }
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
        background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '24px', padding: '40px', width: '100%', maxWidth: '420px'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h1 style={{ fontFamily: "'Space Mono',monospace", fontSize: '22px', fontWeight: '700', color: '#e2e8f0', margin: '0 0 6px' }}>
            Exam<span style={{ color: '#818cf8' }}>DNA</span>
          </h1>
          <p style={{ fontSize: '14px', color: '#475569', margin: 0 }}>
            {isRegister ? 'Create Parent Account' : 'Parent Dashboard Login'}
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {isRegister && (
            <>
              <input placeholder="Your Name" value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                style={inputStyle} />
              <input placeholder="Your Phone" value={form.phone}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                style={inputStyle} />
              <input placeholder="Student's Email" value={form.studentEmail}
                onChange={e => setForm(f => ({ ...f, studentEmail: e.target.value }))}
                style={{ ...inputStyle, borderColor: 'rgba(99,102,241,0.3)' }} />
              <p style={{ fontSize: '11px', color: '#475569', margin: '-8px 0 0', paddingLeft: '4px' }}>
                ℹ️ Enter your child's registered email
              </p>
            </>
          )}

          <input placeholder="Your Email" type="email" value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            style={inputStyle} />

          <input placeholder="Password" type="password" value={form.password}
            onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
            style={inputStyle} />

          {error && (
            <div style={{
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
              color: '#fca5a5', padding: '10px 14px', borderRadius: '10px', fontSize: '13px'
            }}>{error}</div>
          )}

          <button onClick={handleSubmit} disabled={loading} style={{
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            border: 'none', color: 'white', padding: '14px',
            borderRadius: '12px', fontSize: '15px', fontWeight: '700',
            cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1
          }}>
            {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Login'}
          </button>

          <p style={{ textAlign: 'center', fontSize: '13px', color: '#475569', margin: 0 }}>
            {isRegister ? 'Already have account?' : 'New parent?'}{' '}
            <span onClick={() => { setIsRegister(!isRegister); setError('') }}
              style={{ color: '#818cf8', cursor: 'pointer', fontWeight: '600' }}>
              {isRegister ? 'Login' : 'Register'}
            </span>
          </p>

          <p style={{ textAlign: 'center', fontSize: '12px', color: '#334155', margin: 0 }}>
            <span onClick={() => navigate('/')} style={{ cursor: 'pointer', color: '#475569' }}>
              ← Student Login
            </span>
          </p>
        </div>
      </div>
    </div>
  )
}

const inputStyle = {
  background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
  color: '#e2e8f0', padding: '12px 16px', borderRadius: '10px',
  fontSize: '14px', outline: 'none', width: '100%', boxSizing: 'border-box'
}