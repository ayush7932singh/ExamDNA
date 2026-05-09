import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function GradePrediction({ user }) {
    const navigate = useNavigate()
    const [stats, setStats] = useState(null)
    const [streak, setStreak] = useState(null)
    const [prediction, setPrediction] = useState(null)
    const [loading, setLoading] = useState(false)
    const [form, setForm] = useState({
        target_exam: 'JEE',
        days_left: 365,
        weak_subjects: []
    })

    useEffect(() => {
        Promise.all([
            api.get('/api/stats/summary'),
            api.get('/api/leaderboard/streak/me')
        ]).then(([s, st]) => {
            setStats(s.data)
            setStreak(st.data)
        }).catch(() => { })
    }, [])

    const toggleSubject = (s) => {
        setForm(f => ({
            ...f,
            weak_subjects: f.weak_subjects.includes(s)
                ? f.weak_subjects.filter(x => x !== s)
                : [...f.weak_subjects, s]
        }))
    }

    const getPrediction = async () => {
        setLoading(true)
        setPrediction(null)
        try {
            const aiUrl = import.meta.env.VITE_AI_URL || 'http://localhost:8001';
            const res = await fetch(`${aiUrl}/api/ai/grade-prediction`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: user?.name || 'Student',
                    target_exam: form.target_exam,
                    avg_score: stats?.avgScore || 0,
                    total_attempts: stats?.totalAttempts || 0,
                    best_score: stats?.bestScore || 0,
                    current_streak: streak?.currentStreak || 0,
                    days_left: form.days_left,
                    weak_subjects: form.weak_subjects
                })
            })
            const data = await res.json()
            setPrediction(data)
        } catch { alert('AI service chal raha hai? localhost:8001 check karo!') }
        setLoading(false)
    }

    const confidenceColor = {
        'High': '#22c55e',
        'Medium': '#f59e0b',
        'Low': '#ef4444'
    }

    const levelColor = {
        'Expert': '#f59e0b',
        'Advanced': '#8b5cf6',
        'Intermediate': '#06b6d4',
        'Beginner': '#64748b'
    }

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
                    <span style={{ color: '#475569', marginLeft: '8px', fontSize: '13px', fontWeight: '400' }}>— Grade Prediction</span>
                </span>
                <button onClick={() => navigate('/dashboard')} style={{
                    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
                    color: '#64748b', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px'
                }}>← Dashboard</button>
            </nav>

            <div style={{ maxWidth: '800px', margin: '0 auto', padding: '32px 24px' }}>

                {/* Header */}
                <div style={{ marginBottom: '28px' }}>
                    <p style={{ fontSize: '12px', color: '#6366f1', fontWeight: '600', letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 6px' }}>AI Powered</p>
                    <h1 style={{ fontSize: '28px', fontWeight: '700', margin: '0 0 6px' }}>Grade Prediction 🎯</h1>
                    <p style={{ fontSize: '14px', color: '#475569', margin: 0 }}>
                        Apni current performance ke basis par AI predict karega — JEE/NEET mein kahan rahoge
                    </p>
                </div>

                {/* Current Stats */}
                {stats && (
                    <div style={{
                        background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: '18px', padding: '20px', marginBottom: '24px'
                    }}>
                        <p style={{ fontSize: '12px', color: '#475569', fontWeight: '600', textTransform: 'uppercase', margin: '0 0 12px' }}>
                            📊 Your Current Stats (Auto-fetched)
                        </p>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '10px' }}>
                            {[
                                { label: 'Avg Score', value: `${stats.avgScore}%`, color: '#6366f1' },
                                { label: 'Best Score', value: `${stats.bestScore}%`, color: '#f59e0b' },
                                { label: 'Attempts', value: stats.totalAttempts, color: '#10b981' },
                                { label: 'Streak', value: `${streak?.currentStreak || 0}🔥`, color: '#ef4444' },
                            ].map((s, i) => (
                                <div key={i} style={{
                                    textAlign: 'center', padding: '10px',
                                    background: `${s.color}10`, borderRadius: '10px',
                                    border: `1px solid ${s.color}20`
                                }}>
                                    <div style={{ fontSize: '18px', fontWeight: '700', color: s.color, fontFamily: "'Space Mono',monospace" }}>{s.value}</div>
                                    <div style={{ fontSize: '11px', color: '#475569', marginTop: '3px' }}>{s.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Form */}
                <div style={{
                    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '18px', padding: '24px', marginBottom: '24px'
                }}>
                    {/* Target Exam */}
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ fontSize: '13px', fontWeight: '600', color: '#94a3b8', display: 'block', marginBottom: '10px' }}>
                            🎯 Target Exam
                        </label>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            {['JEE', 'NEET'].map(e => (
                                <button key={e} onClick={() => setForm(f => ({ ...f, target_exam: e }))} style={{
                                    padding: '10px 28px', borderRadius: '10px', fontSize: '14px', fontWeight: '700',
                                    cursor: 'pointer', border: 'none',
                                    background: form.target_exam === e ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'rgba(255,255,255,0.05)',
                                    color: form.target_exam === e ? 'white' : '#64748b'
                                }}>{e}</button>
                            ))}
                        </div>
                    </div>

                    {/* Days Left */}
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ fontSize: '13px', fontWeight: '600', color: '#94a3b8', display: 'block', marginBottom: '10px' }}>
                            📅 Days Left for Exam: <span style={{ color: '#818cf8' }}>{form.days_left} days</span>
                        </label>
                        <input type="range" min="30" max="730" step="10" value={form.days_left}
                            onChange={e => setForm(f => ({ ...f, days_left: parseInt(e.target.value) }))}
                            style={{ width: '100%', accentColor: '#6366f1', cursor: 'pointer' }} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#334155', marginTop: '4px' }}>
                            <span>30 days</span><span>1 year</span><span>2 years</span>
                        </div>
                    </div>

                    {/* Weak Subjects */}
                    <div>
                        <label style={{ fontSize: '13px', fontWeight: '600', color: '#94a3b8', display: 'block', marginBottom: '10px' }}>
                            ⚠️ Weak Subjects
                        </label>
                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                            {['Physics', 'Chemistry', 'Maths', 'Biology'].map((s, i) => {
                                const colors = ['#06b6d4', '#8b5cf6', '#f59e0b', '#10b981']
                                const selected = form.weak_subjects.includes(s)
                                return (
                                    <button key={s} onClick={() => toggleSubject(s)} style={{
                                        padding: '8px 18px', borderRadius: '10px', fontSize: '13px', fontWeight: '600',
                                        cursor: 'pointer', border: `1px solid ${selected ? colors[i] : 'rgba(255,255,255,0.08)'}`,
                                        background: selected ? `${colors[i]}20` : 'rgba(255,255,255,0.03)',
                                        color: selected ? colors[i] : '#64748b'
                                    }}>{['⚛️', '🧪', '📐', '🔬'][i]} {s}</button>
                                )
                            })}
                        </div>
                    </div>
                </div>

                {/* Predict Button */}
                <button onClick={getPrediction} disabled={loading} style={{
                    width: '100%', padding: '16px', marginBottom: '24px',
                    background: loading ? 'rgba(99,102,241,0.3)' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    border: 'none', borderRadius: '14px', color: 'white',
                    fontSize: '15px', fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer'
                }}>
                    {loading ? '🤖 AI Prediction Generate Ho Rahi Hai...' : '🎯 Predict My Grade'}
                </button>

                {/* Loading */}
                {loading && (
                    <div style={{
                        textAlign: 'center', padding: '40px',
                        background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.15)',
                        borderRadius: '18px', marginBottom: '24px'
                    }}>
                        <div style={{ fontSize: '48px', marginBottom: '12px' }}>🤖</div>
                        <p style={{ color: '#818cf8', fontSize: '15px', margin: 0 }}>AI aapka performance analyse kar raha hai...</p>
                        <p style={{ color: '#334155', fontSize: '13px', margin: '6px 0 0' }}>Yeh 5-10 seconds le sakta hai</p>
                    </div>
                )}

                {/* Prediction Result */}
                {prediction && (
                    <div>
                        {/* Main Result Card */}
                        <div style={{
                            background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.1))',
                            border: '1px solid rgba(99,102,241,0.3)', borderRadius: '24px',
                            padding: '32px', marginBottom: '20px', textAlign: 'center'
                        }}>
                            <p style={{ fontSize: '12px', color: '#818cf8', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 8px' }}>
                                AI Prediction
                            </p>
                            <div style={{ display: 'flex', justifyContent: 'center', gap: '32px', flexWrap: 'wrap', marginBottom: '16px' }}>
                                <div>
                                    <div style={{ fontSize: '52px', fontWeight: '700', color: '#a78bfa', fontFamily: "'Space Mono',monospace", lineHeight: 1 }}>
                                        {prediction.predicted_percentile}
                                    </div>
                                    <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>Percentile</div>
                                </div>
                                <div style={{ width: '1px', background: 'rgba(255,255,255,0.1)' }} />
                                <div>
                                    <div style={{ fontSize: '20px', fontWeight: '700', color: '#c7d2fe', fontFamily: "'Space Mono',monospace", lineHeight: 1.3 }}>
                                        {prediction.predicted_rank}
                                    </div>
                                    <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>Est. Rank</div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '16px' }}>
                                <span style={{
                                    fontSize: '13px', padding: '5px 14px', borderRadius: '8px', fontWeight: '600',
                                    background: `${confidenceColor[prediction.confidence] || '#64748b'}20`,
                                    color: confidenceColor[prediction.confidence] || '#64748b',
                                    border: `1px solid ${confidenceColor[prediction.confidence] || '#64748b'}30`
                                }}>Confidence: {prediction.confidence}</span>
                                <span style={{
                                    fontSize: '13px', padding: '5px 14px', borderRadius: '8px', fontWeight: '600',
                                    background: `${levelColor[prediction.current_level] || '#64748b'}20`,
                                    color: levelColor[prediction.current_level] || '#64748b',
                                    border: `1px solid ${levelColor[prediction.current_level] || '#64748b'}30`
                                }}>Level: {prediction.current_level}</span>
                            </div>

                            <p style={{ fontSize: '15px', color: '#c7d2fe', lineHeight: 1.6, margin: 0, fontStyle: 'italic' }}>
                                "{prediction.prediction_message}"
                            </p>
                        </div>

                        {/* Strengths + Improvements */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '16px' }}>
                            <div style={{
                                background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)',
                                borderRadius: '16px', padding: '18px'
                            }}>
                                <p style={{ fontSize: '12px', color: '#4ade80', fontWeight: '700', textTransform: 'uppercase', margin: '0 0 10px' }}>💪 Strengths</p>
                                {prediction.strengths?.map((s, i) => (
                                    <div key={i} style={{ fontSize: '13px', color: '#86efac', padding: '3px 0' }}>✓ {s}</div>
                                ))}
                            </div>
                            <div style={{
                                background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)',
                                borderRadius: '16px', padding: '18px'
                            }}>
                                <p style={{ fontSize: '12px', color: '#fbbf24', fontWeight: '700', textTransform: 'uppercase', margin: '0 0 10px' }}>🎯 Improve Karo</p>
                                {prediction.improvement_areas?.map((s, i) => (
                                    <div key={i} style={{ fontSize: '13px', color: '#fcd34d', padding: '3px 0' }}>→ {s}</div>
                                ))}
                            </div>
                        </div>

                        {/* Monthly Targets */}
                        {prediction.monthly_targets && (
                            <div style={{
                                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                                borderRadius: '16px', padding: '20px', marginBottom: '20px'
                            }}>
                                <p style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 14px' }}>
                                    📅 Monthly Targets
                                </p>
                                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                    {prediction.monthly_targets.map((m, i) => (
                                        <div key={i} style={{
                                            flex: 1, minWidth: '140px', padding: '14px', borderRadius: '12px',
                                            background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)',
                                            textAlign: 'center'
                                        }}>
                                            <div style={{ fontSize: '11px', color: '#475569', marginBottom: '6px' }}>Month {m.month}</div>
                                            <div style={{ fontSize: '24px', fontWeight: '700', color: '#818cf8', fontFamily: "'Space Mono',monospace" }}>
                                                {m.target_score}%
                                            </div>
                                            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>{m.focus}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Score needed */}
                        <div style={{
                            background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.2)',
                            borderRadius: '14px', padding: '16px 20px', marginBottom: '20px',
                            display: 'flex', alignItems: 'center', gap: '12px'
                        }}>
                            <span style={{ fontSize: '28px' }}>📈</span>
                            <div>
                                <div style={{ fontSize: '13px', color: '#475569' }}>Next 10 percentile ke liye:</div>
                                <div style={{ fontSize: '15px', fontWeight: '600', color: '#22d3ee' }}>{prediction.score_needed}</div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button onClick={getPrediction} style={{
                                flex: 1, padding: '13px', background: 'rgba(99,102,241,0.15)',
                                border: '1px solid rgba(99,102,241,0.3)', color: '#a5b4fc',
                                borderRadius: '12px', fontSize: '14px', fontWeight: '600', cursor: 'pointer'
                            }}>🔄 Recalculate</button>
                            <button onClick={() => navigate('/study-plan')} style={{
                                flex: 1, padding: '13px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                border: 'none', color: 'white', borderRadius: '12px',
                                fontSize: '14px', fontWeight: '600', cursor: 'pointer'
                            }}>📅 Get Study Plan</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}