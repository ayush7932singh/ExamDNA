import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

const aiApi = async (endpoint, body) => {
    try {
        const AI_URL = import.meta.env.VITE_AI_URL || 'http://localhost:8001'
        const res = await fetch(`${AI_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        })
        if (!res.ok) return null
        return res.json()
    } catch { return null }
}

export default function MockTest() {
    const navigate = useNavigate()
    const [screen, setScreen] = useState('select') // select | test | result
    const [examType, setExamType] = useState('JEE')
    const [testData, setTestData] = useState(null)
    const [answers, setAnswers] = useState({})
    const [current, setCurrent] = useState(0)
    const [currentSection, setCurrentSection] = useState(0)
    const [timeLeft, setTimeLeft] = useState(0)
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState(null)
    const [submitting, setSubmitting] = useState(false)
    const [aiExplanation, setAiExplanation] = useState(null)
    const [aiLoading, setAiLoading] = useState(false)
    const [showExplanation, setShowExplanation] = useState(false)
    const timerRef = useRef(null)

    useEffect(() => {
        if (screen !== 'test') return
        timerRef.current = setInterval(() => {
            setTimeLeft(t => {
                if (t <= 1) {
                    clearInterval(timerRef.current)
                    handleSubmit(true)
                    return 0
                }
                return t - 1
            })
        }, 1000)
        return () => clearInterval(timerRef.current)
    }, [screen])

    const startTest = async () => {
        setLoading(true)
        try {
            const res = await api.get(`/api/mocktest/${examType.toLowerCase()}`)
            setTestData(res.data)
            setTimeLeft(res.data.durationMinutes * 60)
            setAnswers({})
            setCurrent(0)
            setCurrentSection(0)
            setScreen('test')
        } catch { alert('Test load nahi hua!') }
        setLoading(false)
    }

    const handleSubmit = async (autoSubmit = false) => {
        if (!autoSubmit) {
            const unattempted = testData.questions.length - Object.keys(answers).length
            if (unattempted > 0 && !window.confirm(`${unattempted} questions unattempted hain. Submit karna chahte ho?`)) return
        }
        clearInterval(timerRef.current)
        setSubmitting(true)

        const timeTaken = testData.durationMinutes * 60 - timeLeft
        const answerList = testData.questions.map(q => ({
            questionId: q.id,
            selectedAnswer: answers[q.id] || ''
        }))

        try {
            const res = await api.post('/api/mocktest/submit', {
                examType,
                timeTakenSeconds: timeTaken,
                answers: answerList
            })
            setResult(res.data)
            setScreen('result')
        } catch { alert('Submit error!') }
        setSubmitting(false)
    }

    const formatTime = (s) => {
        const h = Math.floor(s / 3600)
        const m = Math.floor((s % 3600) / 60)
        const sec = s % 60
        return h > 0
            ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
            : `${m}:${String(sec).padStart(2, '0')}`
    }

    const getSectionForQuestion = (idx) => {
        if (!testData) return null
        return testData.sections.find(s => idx >= s.from && idx <= s.to)
    }

    const getQuestionStatus = (idx) => {
        const q = testData?.questions[idx]
        if (!q) return 'unattempted'
        return answers[q.id] ? 'attempted' : 'unattempted'
    }

    // ── SELECT SCREEN ─────────────────────────────
    if (screen === 'select') return (
        <div style={{
            minHeight: '100vh', background: 'linear-gradient(135deg, #0a0a1a, #0d1117)',
            color: '#e2e8f0', fontFamily: "'DM Sans', sans-serif",
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px'
        }}>
            <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Mono:wght@700&display=swap" rel="stylesheet" />

            <div style={{ maxWidth: '600px', width: '100%' }}>
                <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                    <p style={{ fontSize: '12px', color: '#6366f1', fontWeight: '600', letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 8px' }}>Full Simulation</p>
                    <h1 style={{ fontSize: '30px', fontWeight: '700', margin: '0 0 6px' }}>Mock Test ⚡</h1>
                    <p style={{ fontSize: '14px', color: '#475569', margin: 0 }}>Real exam conditions — timer, sections, JEE marking scheme</p>
                </div>

                {/* Exam Type */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '28px' }}>
                    {[
                        { name: 'JEE', icon: '⚛️', desc: '90 Questions • 3 Hours • Physics+Chemistry+Maths', color: '#6366f1', marking: '+4/-1' },
                        { name: 'NEET', icon: '🧬', desc: '90 Questions • 3h 20min • Physics+Chemistry', color: '#10b981', marking: '+4/-1' }
                    ].map(e => (
                        <div key={e.name} onClick={() => setExamType(e.name)} style={{
                            padding: '24px', borderRadius: '20px', cursor: 'pointer',
                            background: examType === e.name ? `${e.color}15` : 'rgba(255,255,255,0.03)',
                            border: `2px solid ${examType === e.name ? e.color : 'rgba(255,255,255,0.06)'}`,
                            transition: 'all 0.2s', position: 'relative'
                        }}>
                            {examType === e.name && (
                                <div style={{
                                    position: 'absolute', top: '12px', right: '12px',
                                    width: '22px', height: '22px', borderRadius: '50%',
                                    background: e.color, display: 'flex', alignItems: 'center',
                                    justifyContent: 'center', fontSize: '12px'
                                }}>✓</div>
                            )}
                            <div style={{ fontSize: '36px', marginBottom: '12px' }}>{e.icon}</div>
                            <div style={{ fontSize: '18px', fontWeight: '700', color: examType === e.name ? e.color : '#e2e8f0', marginBottom: '6px' }}>{e.name}</div>
                            <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.5 }}>{e.desc}</div>
                            <div style={{
                                marginTop: '12px', display: 'inline-block', fontSize: '11px',
                                padding: '3px 10px', borderRadius: '6px',
                                background: `${e.color}15`, color: e.color, fontWeight: '600'
                            }}>Marking: {e.marking}</div>
                        </div>
                    ))}
                </div>

                {/* Instructions */}
                <div style={{
                    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '16px', padding: '20px', marginBottom: '24px'
                }}>
                    <h3 style={{ fontSize: '13px', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 12px' }}>
                        📋 Instructions
                    </h3>
                    {[
                        '⏱️ Timer automatically starts — exam auto-submits when time ends',
                        '✅ Green = Attempted, ⬜ Grey = Unattempted',
                        '📊 JEE Marking: +4 for correct, -1 for wrong, 0 for unattempted',
                        '🚫 Once started, you cannot pause the timer',
                        '💡 AI explanation available after each wrong answer in result'
                    ].map((inst, i) => (
                        <div key={i} style={{ fontSize: '13px', color: '#475569', padding: '4px 0', borderBottom: i < 4 ? '0.5px solid rgba(255,255,255,0.04)' : 'none' }}>
                            {inst}
                        </div>
                    ))}
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                    <button onClick={() => navigate('/dashboard')} style={{
                        flex: 1, padding: '14px', background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(255,255,255,0.08)', color: '#64748b',
                        borderRadius: '14px', fontSize: '14px', fontWeight: '600', cursor: 'pointer'
                    }}>← Back</button>
                    <button onClick={startTest} disabled={loading} style={{
                        flex: 3, padding: '14px',
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        border: 'none', color: 'white', borderRadius: '14px',
                        fontSize: '15px', fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer',
                        opacity: loading ? 0.7 : 1
                    }}>
                        {loading ? '⏳ Loading questions...' : `🚀 Start ${examType} Mock Test`}
                    </button>
                </div>
            </div>
        </div>
    )

    // ── RESULT SCREEN ─────────────────────────────
    if (screen === 'result' && result) return (
        <div style={{
            minHeight: '100vh', background: 'linear-gradient(135deg, #0a0a1a, #0d1117)',
            color: '#e2e8f0', fontFamily: "'DM Sans', sans-serif"
        }}>
            <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Mono:wght@700&display=swap" rel="stylesheet" />

            <nav style={{
                background: 'rgba(10,10,26,0.9)', backdropFilter: 'blur(20px)',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
                padding: '0 24px', height: '60px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between'
            }}>
                <span style={{ fontFamily: "'Space Mono',monospace", fontSize: '15px', fontWeight: '700' }}>
                    Exam<span style={{ color: '#818cf8' }}>DNA</span>
                    <span style={{ color: '#475569', marginLeft: '8px', fontSize: '13px', fontWeight: '400' }}>— Result</span>
                </span>
                <button onClick={() => navigate('/dashboard')} style={{
                    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
                    color: '#64748b', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px'
                }}>Dashboard</button>
            </nav>

            <div style={{ maxWidth: '800px', margin: '0 auto', padding: '32px 24px' }}>

                {/* Score Banner */}
                <div style={{
                    background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.1))',
                    border: '1px solid rgba(99,102,241,0.3)', borderRadius: '24px',
                    padding: '32px', marginBottom: '24px', textAlign: 'center'
                }}>
                    <div style={{ fontSize: '56px', marginBottom: '12px' }}>
                        {result.score >= result.maxScore * 0.7 ? '🎉' : result.score >= result.maxScore * 0.4 ? '👍' : '💪'}
                    </div>
                    <h2 style={{ fontSize: '28px', fontWeight: '700', margin: '0 0 6px' }}>{result.examType} Mock Test Complete!</h2>
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: '8px', margin: '16px 0' }}>
                        <span style={{ fontSize: '64px', fontWeight: '700', color: '#a78bfa', fontFamily: "'Space Mono',monospace", lineHeight: 1 }}>
                            {result.score}
                        </span>
                        <span style={{ fontSize: '20px', color: '#6366f1' }}>/ {result.maxScore}</span>
                    </div>
                    <p style={{ fontSize: '14px', color: '#475569', margin: 0 }}>
                        Time taken: {formatTime(result.timeTaken)}
                    </p>
                </div>

                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '24px' }}>
                    {[
                        { label: 'Attempted', value: result.attempted, color: '#6366f1', icon: '📝' },
                        { label: 'Correct', value: result.correct, color: '#22c55e', icon: '✅' },
                        { label: 'Wrong', value: result.wrong, color: '#ef4444', icon: '❌' },
                        { label: 'Unattempted', value: result.unattempted, color: '#64748b', icon: '⬜' },
                    ].map((s, i) => (
                        <div key={i} style={{
                            background: 'rgba(255,255,255,0.04)', border: `1px solid ${s.color}20`,
                            borderRadius: '16px', padding: '16px', textAlign: 'center'
                        }}>
                            <div style={{ fontSize: '22px', marginBottom: '6px' }}>{s.icon}</div>
                            <div style={{ fontSize: '24px', fontWeight: '700', color: s.color, fontFamily: "'Space Mono',monospace" }}>{s.value}</div>
                            <div style={{ fontSize: '11px', color: '#475569', marginTop: '3px' }}>{s.label}</div>
                        </div>
                    ))}
                </div>

                {/* Analysis */}
                <div style={{
                    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '18px', padding: '24px', marginBottom: '24px'
                }}>
                    <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 16px' }}>
                        📊 Performance Analysis
                    </h3>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        {[
                            { label: 'Accuracy', value: `${result.attempted > 0 ? Math.round(result.correct * 100 / result.attempted) : 0}%`, color: '#6366f1' },
                            { label: 'Attempt Rate', value: `${Math.round(result.attempted * 100 / result.total)}%`, color: '#8b5cf6' },
                            { label: 'Score %', value: `${Math.round(result.score * 100 / result.maxScore)}%`, color: '#f59e0b' },
                        ].map((a, i) => (
                            <div key={i} style={{
                                flex: 1, minWidth: '140px', padding: '14px',
                                background: `${a.color}10`, border: `1px solid ${a.color}20`,
                                borderRadius: '12px', textAlign: 'center'
                            }}>
                                <div style={{ fontSize: '24px', fontWeight: '700', color: a.color, fontFamily: "'Space Mono',monospace" }}>{a.value}</div>
                                <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>{a.label}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Buttons */}
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button onClick={() => { setScreen('select'); setResult(null); setTestData(null) }} style={{
                        flex: 1, padding: '14px', background: 'rgba(99,102,241,0.15)',
                        border: '1px solid rgba(99,102,241,0.3)', color: '#a5b4fc',
                        borderRadius: '12px', fontSize: '14px', fontWeight: '600', cursor: 'pointer'
                    }}>🔄 New Mock Test</button>
                    <button onClick={() => navigate('/dashboard')} style={{
                        flex: 1, padding: '14px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        border: 'none', color: 'white', borderRadius: '12px',
                        fontSize: '14px', fontWeight: '600', cursor: 'pointer'
                    }}>🏠 Dashboard</button>
                </div>
            </div>
        </div>
    )

    // ── TEST SCREEN ───────────────────────────────
    if (!testData) return null
    const q = testData.questions[current]
    const section = getSectionForQuestion(current)
    const options = [
        { key: 'A', text: q?.optionA || q?.optiona },
        { key: 'B', text: q?.optionB || q?.optionb },
        { key: 'C', text: q?.optionC || q?.optionc },
        { key: 'D', text: q?.optionD || q?.optiond },
    ]
    const attempted = Object.keys(answers).length
    const progress = (attempted / testData.questions.length) * 100

    return (
        <div style={{
            minHeight: '100vh', background: '#0a0a1a',
            color: '#e2e8f0', fontFamily: "'DM Sans', sans-serif",
            display: 'grid', gridTemplateColumns: '1fr 260px'
        }}>
            <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Mono:wght@700&display=swap" rel="stylesheet" />

            {/* Main Area */}
            <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>

                {/* Header */}
                <div style={{
                    background: 'rgba(10,10,26,0.95)', borderBottom: '1px solid rgba(255,255,255,0.06)',
                    padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                }}>
                    <span style={{ fontFamily: "'Space Mono',monospace", fontSize: '14px', fontWeight: '700' }}>
                        Exam<span style={{ color: '#818cf8' }}>DNA</span>
                        <span style={{ color: '#475569', marginLeft: '8px', fontSize: '11px' }}>— {examType} Mock Test</span>
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                            fontFamily: "'Space Mono',monospace", fontSize: '18px', fontWeight: '700',
                            padding: '6px 16px', borderRadius: '10px',
                            background: timeLeft < 600 ? 'rgba(239,68,68,0.2)' : timeLeft < 1800 ? 'rgba(245,158,11,0.2)' : 'rgba(99,102,241,0.15)',
                            border: `1px solid ${timeLeft < 600 ? 'rgba(239,68,68,0.4)' : timeLeft < 1800 ? 'rgba(245,158,11,0.4)' : 'rgba(99,102,241,0.3)'}`,
                            color: timeLeft < 600 ? '#fca5a5' : timeLeft < 1800 ? '#fbbf24' : '#a5b4fc'
                        }}>⏱ {formatTime(timeLeft)}</div>
                        <button onClick={() => handleSubmit(false)} disabled={submitting} style={{
                            background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                            border: 'none', color: 'white', padding: '8px 18px',
                            borderRadius: '10px', fontSize: '13px', fontWeight: '700', cursor: 'pointer'
                        }}>
                            {submitting ? 'Submitting...' : 'Submit Test ✓'}
                        </button>
                    </div>
                </div>

                {/* Progress */}
                <div style={{ height: '3px', background: 'rgba(255,255,255,0.06)' }}>
                    <div style={{ height: '3px', background: `linear-gradient(90deg, ${section?.color || '#6366f1'}, #8b5cf6)`, width: `${progress}%`, transition: 'width 0.3s' }} />
                </div>

                {/* Question Area */}
                <div style={{ flex: 1, overflow: 'auto', padding: '24px 32px' }}>

                    {/* Section + Question info */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            {section && (
                                <span style={{
                                    fontSize: '12px', padding: '4px 12px', borderRadius: '8px',
                                    background: `${section.color}20`, color: section.color,
                                    border: `1px solid ${section.color}30`, fontWeight: '600'
                                }}>{section.name}</span>
                            )}
                            <span style={{ fontSize: '12px', color: '#475569' }}>Q{current + 1} of {testData.questions.length}</span>
                            <span style={{
                                fontSize: '11px', padding: '3px 8px', borderRadius: '6px',
                                background: 'rgba(245,158,11,0.1)', color: '#fbbf24'
                            }}>Level {q?.difficulty}</span>
                        </div>
                        <span style={{ fontSize: '12px', color: '#475569' }}>{attempted} attempted</span>
                    </div>

                    {/* Question */}
                    <div style={{
                        background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: '18px', padding: '24px', marginBottom: '20px'
                    }}>
                        <p style={{ fontSize: '16px', fontWeight: '500', lineHeight: 1.6, margin: 0 }}>
                            {q?.questionText}
                        </p>
                    </div>

                    {/* Options */}
                    <div style={{ marginBottom: '16px' }}>
                        {options.map(opt => (
                            <button key={opt.key}
                                onClick={() => setAnswers(a => ({ ...a, [q.id]: opt.key }))}
                                style={{
                                    width: '100%', textAlign: 'left', padding: '14px 18px',
                                    borderRadius: '14px', border: '1px solid', cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', gap: '12px',
                                    fontSize: '14px', fontWeight: '500', transition: 'all 0.15s', marginBottom: '10px',
                                    background: answers[q.id] === opt.key ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.03)',
                                    borderColor: answers[q.id] === opt.key ? '#6366f1' : 'rgba(255,255,255,0.08)',
                                    color: answers[q.id] === opt.key ? '#a5b4fc' : '#cbd5e1'
                                }}>
                                <span style={{
                                    width: '30px', height: '30px', borderRadius: '8px', flexShrink: 0,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '12px', fontWeight: '700',
                                    background: answers[q.id] === opt.key ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.06)',
                                    color: answers[q.id] === opt.key ? '#818cf8' : '#64748b'
                                }}>{opt.key}</span>
                                {opt.text}
                            </button>
                        ))}
                    </div>

                    {/* Clear + Nav */}
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button onClick={() => setAnswers(a => { const n = { ...a }; delete n[q.id]; return n })}
                            style={{
                                padding: '10px 18px', background: 'rgba(239,68,68,0.1)',
                                border: '1px solid rgba(239,68,68,0.2)', color: '#fca5a5',
                                borderRadius: '10px', fontSize: '13px', cursor: 'pointer', fontWeight: '500'
                            }}>Clear</button>
                        <button onClick={() => setCurrent(c => Math.max(0, c - 1))} disabled={current === 0}
                            style={{
                                padding: '10px 18px', background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.08)', color: '#64748b',
                                borderRadius: '10px', fontSize: '13px', cursor: 'pointer', fontWeight: '500',
                                opacity: current === 0 ? 0.3 : 1
                            }}>← Prev</button>
                        <button onClick={() => setCurrent(c => Math.min(testData.questions.length - 1, c + 1))}
                            disabled={current === testData.questions.length - 1}
                            style={{
                                flex: 1, padding: '10px', background: 'rgba(99,102,241,0.15)',
                                border: '1px solid rgba(99,102,241,0.3)', color: '#a5b4fc',
                                borderRadius: '10px', fontSize: '13px', cursor: 'pointer', fontWeight: '600',
                                opacity: current === testData.questions.length - 1 ? 0.3 : 1
                            }}>Next →</button>
                    </div>
                </div>
            </div>

            {/* Sidebar */}
            <div style={{
                background: 'rgba(255,255,255,0.02)', borderLeft: '1px solid rgba(255,255,255,0.06)',
                height: '100vh', overflow: 'auto', padding: '16px'
            }}>
                <p style={{ fontSize: '12px', color: '#475569', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 12px' }}>
                    Question Palette
                </p>

                {/* Section tabs */}
                <div style={{ display: 'flex', gap: '6px', marginBottom: '14px', flexWrap: 'wrap' }}>
                    {testData.sections.map((s, i) => (
                        <button key={i}
                            onClick={() => { setCurrentSection(i); setCurrent(s.from) }}
                            style={{
                                padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: '600',
                                cursor: 'pointer', border: 'none',
                                background: currentSection === i ? s.color : 'rgba(255,255,255,0.05)',
                                color: currentSection === i ? 'white' : '#64748b'
                            }}>{s.name}</button>
                    ))}
                </div>

                {/* Question dots */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {testData.questions.map((q, i) => {
                        const sec = getSectionForQuestion(i)
                        const isAttempted = !!answers[q.id]
                        const isCurrent = i === current
                        return (
                            <button key={i} onClick={() => setCurrent(i)} style={{
                                width: '32px', height: '32px', borderRadius: '8px',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '11px', fontWeight: '600', cursor: 'pointer', border: 'none',
                                background: isCurrent ? (sec?.color || '#6366f1') :
                                    isAttempted ? 'rgba(34,197,94,0.25)' : 'rgba(255,255,255,0.05)',
                                color: isCurrent ? 'white' : isAttempted ? '#86efac' : '#475569',
                                outline: isCurrent ? `2px solid ${sec?.color || '#6366f1'}` : 'none'
                            }}>{i + 1}</button>
                        )
                    })}
                </div>

                {/* Legend */}
                <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {[
                        { color: '#22c55e', label: 'Attempted', bg: 'rgba(34,197,94,0.25)' },
                        { color: '#475569', label: 'Unattempted', bg: 'rgba(255,255,255,0.05)' },
                        { color: 'white', label: 'Current', bg: '#6366f1' },
                    ].map((l, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#475569' }}>
                            <div style={{ width: '14px', height: '14px', borderRadius: '4px', background: l.bg, flexShrink: 0 }} />
                            {l.label}
                        </div>
                    ))}
                </div>

                {/* Stats */}
                <div style={{
                    marginTop: '16px', padding: '12px', borderRadius: '12px',
                    background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)'
                }}>
                    <div style={{ fontSize: '11px', color: '#475569', marginBottom: '8px', textTransform: 'uppercase', fontWeight: '600' }}>Live Stats</div>
                    {[
                        { label: 'Attempted', value: attempted, color: '#22c55e' },
                        { label: 'Remaining', value: testData.questions.length - attempted, color: '#f59e0b' },
                    ].map((s, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', padding: '3px 0' }}>
                            <span style={{ color: '#475569' }}>{s.label}</span>
                            <span style={{ color: s.color, fontWeight: '700', fontFamily: "'Space Mono',monospace" }}>{s.value}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}