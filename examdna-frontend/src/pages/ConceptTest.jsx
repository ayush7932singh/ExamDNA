import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

const TOPICS = [
    { name: 'Kinematics', subject: 'Physics', icon: '🏃', color: '#06b6d4' },
    { name: 'Newton Laws', subject: 'Physics', icon: '⚖️', color: '#6366f1' },
    { name: 'Thermodynamics', subject: 'Physics', icon: '🌡️', color: '#f59e0b' },
    { name: 'Optics', subject: 'Physics', icon: '🔭', color: '#8b5cf6' },
    { name: 'Electricity', subject: 'Physics', icon: '⚡', color: '#eab308' },
    { name: 'Atomic Structure', subject: 'Chemistry', icon: '⚛️', color: '#10b981' },
    { name: 'Organic Chemistry', subject: 'Chemistry', icon: '🧪', color: '#8b5cf6' },
    { name: 'Periodic Table', subject: 'Chemistry', icon: '📊', color: '#06b6d4' },
    { name: 'Equilibrium', subject: 'Chemistry', icon: '⚖️', color: '#f59e0b' },
    { name: 'Calculus', subject: 'Maths', icon: '∫', color: '#6366f1' },
    { name: 'Trigonometry', subject: 'Maths', icon: '📐', color: '#10b981' },
    { name: 'Algebra', subject: 'Maths', icon: '🔢', color: '#f59e0b' },
    { name: 'Probability', subject: 'Maths', icon: '🎲', color: '#8b5cf6' },
    { name: 'Vectors', subject: 'Maths', icon: '➡️', color: '#06b6d4' },
]

export default function ConceptTest() {
    const navigate = useNavigate()
    const [screen, setScreen] = useState('select') // select | test | result
    const [selectedTopic, setSelectedTopic] = useState(null)
    const [testData, setTestData] = useState(null)
    const [currentFormat, setCurrentFormat] = useState(0)
    const [answers, setAnswers] = useState({})
    const [userInput, setUserInput] = useState('')
    const [checked, setChecked] = useState(false)
    const [results, setResults] = useState([])
    const [loading, setLoading] = useState(false)
    const [filterSubject, setFilterSubject] = useState('All')

    const startTest = async () => {
        setLoading(true)
        try {
            const res = await api.get(`/api/quiz/concept-test/${selectedTopic.name}`)
            if (res.data.error) { alert(res.data.error); setLoading(false); return }
            setTestData(res.data)
            setCurrentFormat(0)
            setAnswers({})
            setUserInput('')
            setChecked(false)
            setResults([])
            setScreen('test')
        } catch { alert('Test load nahi hua!') }
        setLoading(false)
    }

    const checkAnswer = () => {
        const test = testData.tests[currentFormat]
        let userAnswer = ''
        let isCorrect = false

        if (test.type === 'MCQ') {
            userAnswer = answers[currentFormat] || ''
            isCorrect = userAnswer === test.correctAnswer
        } else if (test.type === 'TRUE_FALSE') {
            userAnswer = answers[currentFormat] || ''
            isCorrect = userAnswer === test.correctAnswer
        } else if (test.type === 'FILL_BLANK') {
            userAnswer = userInput.trim()
            // Case insensitive partial match
            isCorrect = test.correctAnswer.toLowerCase().includes(userAnswer.toLowerCase()) ||
                userAnswer.toLowerCase().includes(test.correctAnswer.toLowerCase().split(' ')[0])
        }

        setResults(r => [...r, { format: test.format, isCorrect, userAnswer, correctAnswer: test.correctAnswer }])
        setChecked(true)
    }

    const nextFormat = () => {
        if (currentFormat + 1 < testData.tests.length) {
            setCurrentFormat(f => f + 1)
            setChecked(false)
            setUserInput('')
        } else {
            setScreen('result')
        }
    }

    const filteredTopics = filterSubject === 'All' ? TOPICS : TOPICS.filter(t => t.subject === filterSubject)
    const score = results.filter(r => r.isCorrect).length

    // ── SELECT SCREEN ──────────────────────────────
    if (screen === 'select') return (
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
                    <span style={{ color: '#475569', marginLeft: '8px', fontSize: '13px', fontWeight: '400' }}>— 3-Way Concept Test</span>
                </span>
                <button onClick={() => navigate('/dashboard')} style={{
                    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
                    color: '#64748b', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px'
                }}>← Dashboard</button>
            </nav>

            <div style={{ maxWidth: '800px', margin: '0 auto', padding: '32px 24px' }}>
                <div style={{ marginBottom: '28px' }}>
                    <p style={{ fontSize: '12px', color: '#6366f1', fontWeight: '600', letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 6px' }}>
                        True Understanding
                    </p>
                    <h1 style={{ fontSize: '28px', fontWeight: '700', margin: '0 0 6px' }}>3-Way Concept Test 🧠</h1>
                    <p style={{ fontSize: '14px', color: '#475569', margin: 0 }}>
                        Ek concept ko 3 alag tarike se test karo — MCQ, True/False, aur Fill in the Blank
                    </p>
                </div>

                {/* Format Preview */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '12px', marginBottom: '28px' }}>
                    {[
                        { icon: '🔵', name: 'MCQ', desc: '4 options mein se sahi answer chuno', color: '#6366f1' },
                        { icon: '✅', name: 'True / False', desc: 'Statement sahi hai ya galat?', color: '#10b981' },
                        { icon: '✏️', name: 'Fill in Blank', desc: 'Answer khud type karo', color: '#f59e0b' },
                    ].map((f, i) => (
                        <div key={i} style={{
                            padding: '16px', borderRadius: '14px',
                            background: `${f.color}10`, border: `1px solid ${f.color}20`, textAlign: 'center'
                        }}>
                            <div style={{ fontSize: '28px', marginBottom: '8px' }}>{f.icon}</div>
                            <div style={{ fontSize: '13px', fontWeight: '700', color: f.color, marginBottom: '4px' }}>Round {i + 1}: {f.name}</div>
                            <div style={{ fontSize: '11px', color: '#475569' }}>{f.desc}</div>
                        </div>
                    ))}
                </div>

                {/* Subject Filter */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                    {['All', 'Physics', 'Chemistry', 'Maths'].map(s => (
                        <button key={s} onClick={() => setFilterSubject(s)} style={{
                            padding: '6px 16px', borderRadius: '8px', fontSize: '12px', fontWeight: '600',
                            cursor: 'pointer', border: 'none',
                            background: filterSubject === s ? '#6366f1' : 'rgba(255,255,255,0.05)',
                            color: filterSubject === s ? 'white' : '#64748b'
                        }}>{s}</button>
                    ))}
                </div>

                {/* Topic Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px,1fr))', gap: '10px', marginBottom: '24px' }}>
                    {filteredTopics.map((t, i) => (
                        <div key={i} onClick={() => setSelectedTopic(t)} style={{
                            padding: '16px', borderRadius: '14px', cursor: 'pointer', transition: 'all 0.2s',
                            background: selectedTopic?.name === t.name ? `${t.color}15` : 'rgba(255,255,255,0.03)',
                            border: `2px solid ${selectedTopic?.name === t.name ? t.color : 'rgba(255,255,255,0.06)'}`,
                        }}>
                            <div style={{ fontSize: '24px', marginBottom: '6px' }}>{t.icon}</div>
                            <div style={{ fontSize: '13px', fontWeight: '600', color: selectedTopic?.name === t.name ? t.color : '#e2e8f0' }}>{t.name}</div>
                            <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>{t.subject}</div>
                        </div>
                    ))}
                </div>

                <button onClick={startTest} disabled={!selectedTopic || loading} style={{
                    width: '100%', padding: '16px',
                    background: selectedTopic ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'rgba(255,255,255,0.05)',
                    border: 'none', borderRadius: '14px', color: selectedTopic ? 'white' : '#334155',
                    fontSize: '15px', fontWeight: '700', cursor: selectedTopic ? 'pointer' : 'not-allowed'
                }}>
                    {loading ? '⏳ Loading...' : `🧠 Start ${selectedTopic?.name || ''} Concept Test`}
                </button>
            </div>
        </div>
    )

    // ── RESULT SCREEN ──────────────────────────────
    if (screen === 'result') return (
        <div style={{
            minHeight: '100vh', background: 'linear-gradient(135deg, #0a0a1a, #0d1117)',
            color: '#e2e8f0', fontFamily: "'DM Sans', sans-serif",
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px'
        }}>
            <div style={{
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '24px', padding: '40px', maxWidth: '500px', width: '100%', textAlign: 'center'
            }}>
                <div style={{ fontSize: '56px', marginBottom: '12px' }}>
                    {score === 3 ? '🏆' : score === 2 ? '🎯' : score === 1 ? '👍' : '💪'}
                </div>
                <h2 style={{ fontSize: '26px', fontWeight: '700', margin: '0 0 6px' }}>
                    {score === 3 ? 'Perfect! Concept Clear Hai!' : score >= 2 ? 'Almost There!' : 'Practice More!'}
                </h2>
                <p style={{ fontSize: '14px', color: '#475569', margin: '0 0 24px' }}>
                    Topic: {selectedTopic?.name}
                </p>

                <div style={{
                    background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.1))',
                    border: '1px solid rgba(99,102,241,0.3)', borderRadius: '18px', padding: '24px', marginBottom: '24px'
                }}>
                    <p style={{ fontSize: '48px', fontWeight: '700', color: '#a78bfa', margin: 0, fontFamily: "'Space Mono',monospace" }}>
                        {score}/3
                    </p>
                    <p style={{ fontSize: '14px', color: '#64748b', margin: '8px 0 0' }}>formats correct</p>
                </div>

                {/* Per format result */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
                    {results.map((r, i) => (
                        <div key={i} style={{
                            display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 14px',
                            borderRadius: '10px', background: r.isCorrect ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                            border: `1px solid ${r.isCorrect ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`
                        }}>
                            <span style={{ fontSize: '18px' }}>{r.isCorrect ? '✅' : '❌'}</span>
                            <div style={{ flex: 1, textAlign: 'left' }}>
                                <div style={{ fontSize: '13px', fontWeight: '600', color: r.isCorrect ? '#86efac' : '#fca5a5' }}>
                                    Round {i + 1}: {r.format}
                                </div>
                                {!r.isCorrect && (
                                    <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>
                                        Your: {r.userAnswer || 'Not answered'} → Correct: {r.correctAnswer}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={() => { setScreen('select'); setSelectedTopic(null) }} style={{
                        flex: 1, padding: '12px', background: 'rgba(99,102,241,0.15)',
                        border: '1px solid rgba(99,102,241,0.3)', color: '#a5b4fc',
                        borderRadius: '12px', fontSize: '14px', fontWeight: '600', cursor: 'pointer'
                    }}>Try Another 🔄</button>
                    <button onClick={() => navigate('/dashboard')} style={{
                        flex: 1, padding: '12px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        border: 'none', color: 'white', borderRadius: '12px',
                        fontSize: '14px', fontWeight: '600', cursor: 'pointer'
                    }}>Dashboard 🏠</button>
                </div>
            </div>
        </div>
    )

    // ── TEST SCREEN ────────────────────────────────
    const test = testData?.tests[currentFormat]
    if (!test) return null

    const formatColors = { MCQ: '#6366f1', TRUE_FALSE: '#10b981', FILL_BLANK: '#f59e0b' }
    const color = formatColors[test.type] || '#6366f1'

    return (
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
                    <span style={{ color: '#475569', marginLeft: '8px', fontSize: '13px', fontWeight: '400' }}>
                        — {selectedTopic?.name} Concept Test
                    </span>
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                    {testData.tests.map((t, i) => (
                        <div key={i} style={{
                            width: '32px', height: '8px', borderRadius: '4px',
                            background: i < currentFormat ? '#22c55e' : i === currentFormat ? color : 'rgba(255,255,255,0.1)'
                        }} />
                    ))}
                </div>
            </nav>

            <div style={{ maxWidth: '650px', margin: '0 auto', padding: '32px 24px' }}>

                {/* Format Badge */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                    <span style={{ fontSize: '28px' }}>{test.icon}</span>
                    <div>
                        <div style={{ fontSize: '12px', color: '#475569' }}>Round {currentFormat + 1} of {testData.tests.length}</div>
                        <div style={{ fontSize: '18px', fontWeight: '700', color }}>Format: {test.format}</div>
                    </div>
                    <div style={{
                        marginLeft: 'auto', fontSize: '12px', padding: '4px 12px', borderRadius: '8px',
                        background: `${color}15`, color, border: `1px solid ${color}20`, fontWeight: '600'
                    }}>{test.subject} — {test.topic}</div>
                </div>

                {/* Question Card */}
                <div style={{
                    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '18px', padding: '24px', marginBottom: '20px'
                }}>
                    <p style={{ fontSize: '16px', fontWeight: '500', lineHeight: 1.6, margin: 0 }}>
                        {test.type === 'TRUE_FALSE' ? test.statement : test.questionText}
                    </p>
                </div>

                {/* MCQ Options */}
                {test.type === 'MCQ' && !checked && (
                    <div style={{ marginBottom: '16px' }}>
                        {Object.entries(test.options).map(([key, val]) => (
                            <button key={key} onClick={() => setAnswers(a => ({ ...a, [currentFormat]: key }))} style={{
                                width: '100%', textAlign: 'left', padding: '14px 18px', borderRadius: '14px',
                                border: '1px solid', cursor: 'pointer', display: 'flex', alignItems: 'center',
                                gap: '12px', fontSize: '14px', fontWeight: '500', marginBottom: '10px',
                                background: answers[currentFormat] === key ? `${color}20` : 'rgba(255,255,255,0.03)',
                                borderColor: answers[currentFormat] === key ? color : 'rgba(255,255,255,0.08)',
                                color: answers[currentFormat] === key ? '#e2e8f0' : '#cbd5e1'
                            }}>
                                <span style={{
                                    width: '30px', height: '30px', borderRadius: '8px', flexShrink: 0,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '12px', fontWeight: '700',
                                    background: answers[currentFormat] === key ? `${color}40` : 'rgba(255,255,255,0.06)',
                                    color: answers[currentFormat] === key ? color : '#64748b'
                                }}>{key}</span>
                                {val}
                            </button>
                        ))}
                    </div>
                )}

                {/* True/False Options */}
                {test.type === 'TRUE_FALSE' && !checked && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                        {['True', 'False'].map(opt => (
                            <button key={opt} onClick={() => setAnswers(a => ({ ...a, [currentFormat]: opt }))} style={{
                                padding: '20px', borderRadius: '14px', border: '2px solid', cursor: 'pointer',
                                fontSize: '16px', fontWeight: '700', transition: 'all 0.2s',
                                background: answers[currentFormat] === opt
                                    ? opt === 'True' ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'
                                    : 'rgba(255,255,255,0.03)',
                                borderColor: answers[currentFormat] === opt
                                    ? opt === 'True' ? '#22c55e' : '#ef4444'
                                    : 'rgba(255,255,255,0.08)',
                                color: answers[currentFormat] === opt
                                    ? opt === 'True' ? '#86efac' : '#fca5a5'
                                    : '#64748b'
                            }}>
                                {opt === 'True' ? '✅ True' : '❌ False'}
                            </button>
                        ))}
                    </div>
                )}

                {/* Fill in Blank */}
                {test.type === 'FILL_BLANK' && !checked && (
                    <div style={{ marginBottom: '16px' }}>
                        <input
                            value={userInput}
                            onChange={e => setUserInput(e.target.value)}
                            placeholder="Apna answer type karo..."
                            onKeyDown={e => e.key === 'Enter' && userInput && checkAnswer()}
                            style={{
                                width: '100%', padding: '16px 20px', borderRadius: '14px',
                                background: 'rgba(255,255,255,0.06)', border: `2px solid ${color}30`,
                                color: '#e2e8f0', fontSize: '16px', outline: 'none',
                                boxSizing: 'border-box', fontWeight: '500'
                            }}
                        />
                        <p style={{ fontSize: '12px', color: '#334155', margin: '8px 0 0 4px' }}>
                            💡 Hint: {test.hint}
                        </p>
                    </div>
                )}

                {/* After Check — Show Result */}
                {checked && (
                    <div>
                        {/* Correct/Wrong banner */}
                        {results[results.length - 1]?.isCorrect ? (
                            <div style={{
                                padding: '16px 20px', borderRadius: '14px', marginBottom: '14px',
                                background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)',
                                color: '#86efac', fontSize: '15px', fontWeight: '600'
                            }}>🎉 Sahi jawab! Bahut badhiya!</div>
                        ) : (
                            <div style={{
                                padding: '16px 20px', borderRadius: '14px', marginBottom: '14px',
                                background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
                                color: '#fca5a5', fontSize: '14px'
                            }}>
                                ❌ Galat! Sahi answer: <strong>{test.correctAnswer}</strong>
                            </div>
                        )}

                        {/* Explanation */}
                        <div style={{
                            padding: '16px 20px', borderRadius: '14px', marginBottom: '16px',
                            background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)'
                        }}>
                            <p style={{ fontSize: '12px', color: '#818cf8', fontWeight: '700', textTransform: 'uppercase', margin: '0 0 8px' }}>
                                📚 Explanation
                            </p>
                            <p style={{ fontSize: '14px', color: '#c7d2fe', lineHeight: 1.6, margin: 0 }}>
                                {test.explanation}
                            </p>
                        </div>
                    </div>
                )}

                {/* Buttons */}
                {!checked ? (
                    <button onClick={checkAnswer}
                        disabled={test.type === 'FILL_BLANK' ? !userInput : !answers[currentFormat]}
                        style={{
                            width: '100%', padding: '14px',
                            background: (test.type === 'FILL_BLANK' ? userInput : answers[currentFormat])
                                ? `linear-gradient(135deg, ${color}, #8b5cf6)` : 'rgba(255,255,255,0.05)',
                            border: 'none', borderRadius: '14px', color: 'white',
                            fontSize: '15px', fontWeight: '600', cursor: 'pointer'
                        }}>
                        Check Answer ✓
                    </button>
                ) : (
                    <button onClick={nextFormat} style={{
                        width: '100%', padding: '14px',
                        background: `linear-gradient(135deg, ${color}, #8b5cf6)`,
                        border: 'none', borderRadius: '14px', color: 'white',
                        fontSize: '15px', fontWeight: '600', cursor: 'pointer'
                    }}>
                        {currentFormat + 1 < testData.tests.length ? 'Next Round →' : 'See Results 🏆'}
                    </button>
                )}
            </div>
        </div>
    )
}