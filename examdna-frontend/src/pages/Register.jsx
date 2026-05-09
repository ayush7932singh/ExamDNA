import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

const AVATARS = ['👨‍🎓', '👩‍🎓', '🧑‍🚀', '🦄', '🐱', '🦁', '🦉', '🎨']

export default function Register({ onLogin }) {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '',
    targetExam: 'JEE', targetYear: 2027, currentClass: '11th', avatar: '👨‍🎓'
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/api/auth/register', form)
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data))
      onLogin(res.data)
    } catch (err) {
      console.error(err)
      setError('Registration fail hua! Email pehle se exist kar sakta hai.')
    }
    setLoading(false)
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0a1a 0%, #0d1117 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px',
      fontFamily: "'DM Sans', sans-serif"
    }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Mono:wght@700&display=swap" rel="stylesheet" />

      <div style={{
        background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '32px', padding: '48px', width: '100%', maxWidth: '540px',
        backdropFilter: 'blur(16px)', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{ fontFamily: "'Space Mono',monospace", fontSize: '32px', fontWeight: '700', color: '#e2e8f0', margin: '0 0 8px' }}>
            Join <span style={{ color: '#818cf8' }}>ExamDNA</span>
          </h1>
          <p style={{ fontSize: '15px', color: '#64748b', margin: 0 }}>Start your AI-powered learning journey</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div style={{ textAlign: 'center' }}>
            <label style={labelStyle}>Choose Your Avatar</label>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '12px' }}>
              {AVATARS.map(a => (
                <div key={a} onClick={() => setForm({...form, avatar: a})} style={{
                  fontSize: '24px', padding: '10px', borderRadius: '14px', cursor: 'pointer',
                  background: form.avatar === a ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.05)',
                  border: `2px solid ${form.avatar === a ? '#818cf8' : 'transparent'}`,
                  transition: 'all 0.2s ease'
                }}>{a}</div>
              ))}
            </div>
          </div>

          <div style={gridStyle}>
            <div style={inputGroupStyle}>
              <label style={labelStyle}>Full Name</label>
              <input placeholder="Ayush Singh" value={form.name} onChange={e => setForm({...form, name: e.target.value})} style={inputStyle} required />
            </div>
            <div style={inputGroupStyle}>
              <label style={labelStyle}>Phone Number</label>
              <input placeholder="+91 9876543210" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} style={inputStyle} required />
            </div>
          </div>

          <div style={inputGroupStyle}>
            <label style={labelStyle}>Email Address</label>
            <input type="email" placeholder="name@example.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} style={inputStyle} required />
          </div>

          <div style={inputGroupStyle}>
            <label style={labelStyle}>Password</label>
            <input type="password" placeholder="••••••••" value={form.password} onChange={e => setForm({...form, password: e.target.value})} style={inputStyle} required />
          </div>

          <div style={gridStyle}>
            <div style={inputGroupStyle}>
              <label style={labelStyle}>Current Class</label>
              <select value={form.currentClass} onChange={e => setForm({...form, currentClass: e.target.value})} style={inputStyle}>
                <option value="11th">Class 11th</option>
                <option value="12th">Class 12th</option>
                <option value="Dropper">Dropper / Repeater</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div style={inputGroupStyle}>
              <label style={labelStyle}>Target Exam</label>
              <select value={form.targetExam} onChange={e => setForm({...form, targetExam: e.target.value})} style={inputStyle}>
                <option value="JEE">JEE Mains/Adv</option>
                <option value="NEET">NEET UG</option>
                <option value="BOARDS">Board Exams</option>
              </select>
            </div>
          </div>

          {error && (
            <div style={{ background: 'rgba(239,68,68,0.1)', color: '#fca5a5', padding: '12px 16px', borderRadius: '14px', fontSize: '14px' }}>
              ❌ {error}
            </div>
          )}

          <button type="submit" disabled={loading} style={buttonStyle}>
            {loading ? 'Creating Account...' : 'Get Started Now 🚀'}
          </button>
        </form>

        <div style={{ marginTop: '32px', textAlign: 'center', fontSize: '15px', color: '#64748b' }}>
          Already have an account?{' '}
          <span onClick={() => navigate('/')} style={{ color: '#818cf8', cursor: 'pointer', fontWeight: '600', textDecoration: 'underline' }}>
            Login here
          </span>
        </div>
      </div>
    </div>
  )
}

const labelStyle = { fontSize: '12px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: '8px' }
const inputGroupStyle = { display: 'flex', flexDirection: 'column' }
const gridStyle = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }
const inputStyle = {
  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
  color: '#e2e8f0', padding: '14px 18px', borderRadius: '14px', fontSize: '15px', outline: 'none', width: '100%', boxSizing: 'border-box'
}
const buttonStyle = {
  background: 'linear-gradient(135deg, #6366f1, #a855f7)', border: 'none', color: 'white', padding: '18px',
  borderRadius: '16px', fontSize: '16px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 10px 25px rgba(99,102,241,0.3)', marginTop: '10px'
}