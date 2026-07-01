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
    if (!res.ok) throw new Error('AI Service Error')
    return res.json()
  } catch (err) {
    console.error('AI API Error:', err)
    return null
  }
}

export default function Quiz() {
  const navigate = useNavigate()
  const [questions, setQuestions] = useState([])
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState(null)
  const [answers, setAnswers] = useState([])
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [timeLeft, setTimeLeft] = useState(600)
  const [hint, setHint] = useState(null)
  const [hintLoading, setHintLoading] = useState(false)
  const [aiExplanation, setAiExplanation] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [answered, setAnswered] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => {
    api.get('/api/quiz/diagnostic')
      .then(res => { 
        setQuestions(res.data)
        if (res.data.length > 0) setTimeLeft(res.data.length * 60)
        setLoading(false) 
      })
      .catch(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (loading || questions.length === 0) return
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); return 0 }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [loading, questions])

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  const getHint = async () => {
    const q = questions[current]
    setHintLoading(true)
    try {
      const data = await aiApi('/api/ai/hint', {
        question_text: q.questionText,
        subject: q.subject,
        topic: q.topic
      })
      if (data) setHint(data.hint)
      else alert('AI hint unavailable. The AI service may be offline.')
    } finally {
      setHintLoading(false)
    }
  }

  const checkAnswer = async () => {
    if (!selected || answered) return
    setAnswered(true)
    const q = questions[current]
    const isCorrect = selected === q.correctAnswer

    if (!isCorrect) {
      setAiLoading(true)
      try {
        const data = await aiApi('/api/ai/why', {
          question_text: q.questionText,
          correct_answer: q.correctAnswer,
          selected_answer: selected,
          subject: q.subject,
          topic: q.topic
        })
        if (data) setAiExplanation(data)
      } finally {
        setAiLoading(false)
      }
    }
  }

  const handleNext = async () => {
    const q = questions[current]
    const newAnswers = [...answers, {
      questionId: q.id,
      selectedAnswer: selected || ''
    }]
    setAnswers(newAnswers)
    setSelected(null)
    setAnswered(false)
    setHint(null)
    setAiExplanation(null)

    if (current + 1 < questions.length) {
      setCurrent(current + 1)
    } else {
      clearInterval(timerRef.current)
      setLoading(true)
      try {
        const res = await api.post('/api/quiz/submit', newAnswers)
        setResult(res.data)
      } catch (err) {
        console.error('Submission Error:', err)
        alert('Could not save quiz data. Please check your session.')
      } finally {
        setLoading(false)
      }
    }
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#0a0a1a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center', color: '#a78bfa' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏳</div>
        <p style={{ fontSize: '16px' }}>Loading questions...</p>
      </div>
    </div>
  )

  if (result) return (
    <div style={{ minHeight: '100vh', background: '#0a0a1a', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{
        background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '24px', padding: '40px', maxWidth: '440px', width: '100%', textAlign: 'center', color: '#e2e8f0'
      }}>
        <div style={{ fontSize: '64px', marginBottom: '16px' }}>
          {result.score >= 70 ? '🎉' : result.score >= 40 ? '👍' : '💪'}
        </div>
        <h2 style={{ fontSize: '28px', fontWeight: '700', margin: '0 0 8px' }}>Quiz Complete!</h2>
        <div style={{
          background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.15))',
          border: '1px solid rgba(99,102,241,0.3)', borderRadius: '18px', padding: '28px', margin: '24px 0'
        }}>
          <p style={{ fontSize: '13px', color: '#818cf8', margin: '0 0 8px' }}>Your Score</p>
          <p style={{ fontSize: '56px', fontWeight: '700', color: '#a78bfa', margin: 0, fontFamily: 'monospace' }}>{result.score}%</p>
          <p style={{ fontSize: '14px', color: '#64748b', margin: '8px 0 0' }}>{result.correct} / {result.total} correct</p>
        </div>
        <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '24px' }}>
          {result.score >= 70 ? 'Outstanding! 🔥 Keep it up!' :
            result.score >= 40 ? 'Good effort! Practice more to improve.' :
              'Don’t give up! You’ll improve with more practice.'}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button onClick={() => navigate('/exam-analysis')}
            style={{ width: '100%', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none', color: 'white', padding: '14px', borderRadius: '12px', fontSize: '15px', fontWeight: '700', cursor: 'pointer' }}>
            View Deep Analysis 📊
          </button>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => { setResult(null); setAnswers([]); setCurrent(0); setSelected(null); setTimeLeft(600); setAnswered(false) }}
              style={{ flex: 1, background: 'rgba(99,102,241,0.2)', border: '1px solid rgba(99,102,241,0.3)', color: '#a5b4fc', padding: '12px', borderRadius: '12px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>
              Play Again 🔄
            </button>
            <button onClick={() => navigate('/dashboard')}
              style={{ flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: '#94a3b8', padding: '12px', borderRadius: '12px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>
              Dashboard 🏠
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  if (questions.length === 0) return (
    <div style={{ minHeight: '100vh', background: '#0a0a1a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: '#64748b' }}>No questions found!</p>
    </div>
  )

  const q = questions[current]
    const options = [
    { key: 'A', text: q?.optionA },
    { key: 'B', text: q?.optionB },
    { key: 'C', text: q?.optionC },
    { key: 'D', text: q?.optionD },
  ]
  const progress = ((current + 1) / questions.length) * 100

  const getOptionStyle = (key) => {
    const base = {
      width: '100%', textAlign: 'left', padding: '14px 18px',
      borderRadius: '14px', border: '1px solid', cursor: answered ? 'default' : 'pointer',
      display: 'flex', alignItems: 'center', gap: '12px', fontSize: '14px',
      fontWeight: '500', transition: 'all 0.2s', marginBottom: '10px'
    }
    if (!answered) {
      return selected === key
        ? { ...base, background: 'rgba(99,102,241,0.2)', borderColor: '#6366f1', color: '#a5b4fc' }
        : { ...base, background: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.08)', color: '#cbd5e1' }
    }
    if (key === q.correctAnswer) return { ...base, background: 'rgba(34,197,94,0.15)', borderColor: '#22c55e', color: '#86efac' }
    if (key === selected && key !== q.correctAnswer) return { ...base, background: 'rgba(239,68,68,0.15)', borderColor: '#ef4444', color: '#fca5a5' }
    return { ...base, background: 'rgba(255,255,255,0.02)', borderColor: 'rgba(255,255,255,0.05)', color: '#475569' }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a1a', color: '#e2e8f0', fontFamily: "'DM Sans', sans-serif" }}>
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
          <span style={{ color: '#475569', fontWeight: '400', marginLeft: '8px', fontSize: '13px' }}>— Quiz</span>
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            fontFamily: "'Space Mono',monospace", fontSize: '15px', fontWeight: '700',
            padding: '6px 14px', borderRadius: '10px',
            background: timeLeft < 60 ? 'rgba(239,68,68,0.2)' : 'rgba(99,102,241,0.15)',
            border: `1px solid ${timeLeft < 60 ? 'rgba(239,68,68,0.4)' : 'rgba(99,102,241,0.3)'}`,
            color: timeLeft < 60 ? '#fca5a5' : '#a5b4fc'
          }}>⏱ {formatTime(timeLeft)}</div>
          <button onClick={() => navigate('/dashboard')} style={{
            background: 'none', border: '1px solid rgba(255,255,255,0.08)',
            color: '#64748b', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px'
          }}>✕ Exit</button>
        </div>
      </nav>

      {/* Progress */}
      <div style={{ height: '3px', background: 'rgba(255,255,255,0.06)' }}>
        <div style={{ height: '3px', background: 'linear-gradient(90deg, #6366f1, #a78bfa)', width: `${progress}%`, transition: 'width 0.3s ease' }} />
      </div>

      <div style={{ maxWidth: '700px', margin: '0 auto', padding: '32px 24px' }}>

        {/* Question info */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <span style={{ fontSize: '13px', color: '#475569' }}>Question {current + 1} of {questions.length}</span>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[q.subject, q.topic, `Level ${q.difficulty}`].map((tag, i) => (
              <span key={i} style={{
                fontSize: '11px', padding: '3px 10px', borderRadius: '6px',
                background: ['rgba(99,102,241,0.1)', 'rgba(139,92,246,0.1)', 'rgba(245,158,11,0.1)'][i],
                color: ['#818cf8', '#a78bfa', '#fbbf24'][i],
                border: `1px solid ${['rgba(99,102,241,0.2)', 'rgba(139,92,246,0.2)', 'rgba(245,158,11,0.2)'][i]}`
              }}>{tag}</span>
            ))}
          </div>
        </div>

        {/* Question */}
        <div style={{
          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '18px', padding: '24px', marginBottom: '20px'
        }}>
          <p style={{ fontSize: '16px', fontWeight: '500', lineHeight: 1.6, margin: 0, color: '#e2e8f0' }}>
            {q.questionText}
          </p>
        </div>

        {/* Options */}
        <div style={{ marginBottom: '16px' }}>
          {options.map(opt => (
            <button key={opt.key} onClick={() => !answered && setSelected(opt.key)} style={getOptionStyle(opt.key)}>
              <span style={{
                width: '30px', height: '30px', borderRadius: '8px', flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '12px', fontWeight: '700',
                background: answered && opt.key === q.correctAnswer ? 'rgba(34,197,94,0.3)' :
                  answered && opt.key === selected ? 'rgba(239,68,68,0.3)' :
                    selected === opt.key ? 'rgba(99,102,241,0.3)' : 'rgba(255,255,255,0.06)',
                color: answered && opt.key === q.correctAnswer ? '#22c55e' :
                  answered && opt.key === selected ? '#ef4444' :
                    selected === opt.key ? '#6366f1' : '#64748b'
              }}>{opt.key}</span>
              {opt.text}
              {answered && opt.key === q.correctAnswer && <span style={{ marginLeft: 'auto', fontSize: '16px' }}>✅</span>}
              {answered && opt.key === selected && opt.key !== q.correctAnswer && <span style={{ marginLeft: 'auto', fontSize: '16px' }}>❌</span>}
            </button>
          ))}
        </div>

        {/* Hint */}
        {!answered && (
          <div style={{ marginBottom: '16px' }}>
            <button onClick={getHint} disabled={hintLoading} style={{
              background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)',
              color: '#fbbf24', padding: '8px 16px', borderRadius: '10px',
              fontSize: '13px', fontWeight: '500', cursor: 'pointer'
            }}>
              {hintLoading ? '🤔 Thinking...' : '💡 Get AI Hint'}
            </button>
            {hint && (
              <div style={{
                marginTop: '10px', padding: '14px 16px',
                background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)',
                borderRadius: '12px', fontSize: '14px', color: '#fcd34d', lineHeight: 1.5
              }}>
                💡 {hint}
              </div>
            )}
          </div>
        )}

        {/* Check Answer / AI Explanation */}
        {!answered ? (
          <button onClick={checkAnswer} disabled={!selected} style={{
            width: '100%', padding: '14px',
            background: selected ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'rgba(255,255,255,0.05)',
            border: 'none', borderRadius: '14px', color: selected ? 'white' : '#475569',
            fontSize: '15px', fontWeight: '600', cursor: selected ? 'pointer' : 'not-allowed',
            transition: 'all 0.2s'
          }}>
            Check Answer ✓
          </button>
        ) : (
          <div>
            {/* AI Explanation for wrong answer */}
            {aiLoading && (
              <div style={{
                padding: '16px', background: 'rgba(99,102,241,0.08)',
                border: '1px solid rgba(99,102,241,0.2)', borderRadius: '14px', marginBottom: '12px',
                color: '#818cf8', fontSize: '14px', textAlign: 'center'
              }}>
                🤖 Generating AI explanation...
              </div>
            )}

            {aiExplanation && (
              <div style={{
                padding: '20px', background: 'rgba(99,102,241,0.08)',
                border: '1px solid rgba(99,102,241,0.25)', borderRadius: '16px', marginBottom: '12px'
              }}>
                <p style={{ fontSize: '13px', fontWeight: '700', color: '#818cf8', margin: '0 0 12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  🤖 AI Explanation
                </p>
                <div style={{ marginBottom: '12px' }}>
                  <p style={{ fontSize: '12px', color: '#6366f1', fontWeight: '600', margin: '0 0 4px' }}>✅ Why correct answer is right:</p>
                  <p style={{ fontSize: '14px', color: '#c7d2fe', lineHeight: 1.6, margin: 0 }}>{aiExplanation.explanation}</p>
                </div>
                <div style={{ marginBottom: '12px', padding: '10px 14px', background: 'rgba(239,68,68,0.08)', borderRadius: '10px', border: '1px solid rgba(239,68,68,0.15)' }}>
                  <p style={{ fontSize: '12px', color: '#f87171', fontWeight: '600', margin: '0 0 4px' }}>⚠️ Your misconception:</p>
                  <p style={{ fontSize: '14px', color: '#fca5a5', lineHeight: 1.5, margin: 0 }}>{aiExplanation.misconception}</p>
                </div>
                <div style={{ padding: '10px 14px', background: 'rgba(34,197,94,0.08)', borderRadius: '10px', border: '1px solid rgba(34,197,94,0.15)' }}>
                  <p style={{ fontSize: '12px', color: '#4ade80', fontWeight: '600', margin: '0 0 4px' }}>💡 Memory tip:</p>
                  <p style={{ fontSize: '14px', color: '#86efac', lineHeight: 1.5, margin: 0 }}>{aiExplanation.tip}</p>
                </div>
              </div>
            )}

            {selected === q.correctAnswer && (
              <div style={{
                padding: '14px 18px', background: 'rgba(34,197,94,0.1)',
                border: '1px solid rgba(34,197,94,0.25)', borderRadius: '14px',
                marginBottom: '12px', color: '#86efac', fontSize: '14px', fontWeight: '500'
              }}>
                🎉 Correct answer! Well done!
              </div>
            )}

            <button onClick={handleNext} style={{
              width: '100%', padding: '14px',
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              border: 'none', borderRadius: '14px', color: 'white',
              fontSize: '15px', fontWeight: '600', cursor: 'pointer'
            }}>
              {current + 1 === questions.length ? 'Submit Quiz 🎯' : 'Next Question →'}
            </button>
          </div>
        )}

        {/* Question dots */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '20px', justifyContent: 'center' }}>
          {questions.map((_, i) => (
            <div key={i} style={{
              width: '28px', height: '28px', borderRadius: '8px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '11px', fontWeight: '600',
              background: i === current ? '#6366f1' : i < current ? 'rgba(34,197,94,0.3)' : 'rgba(255,255,255,0.05)',
              color: i === current ? 'white' : i < current ? '#86efac' : '#475569',
              border: `1px solid ${i === current ? '#6366f1' : i < current ? 'rgba(34,197,94,0.3)' : 'rgba(255,255,255,0.06)'}`
            }}>{i + 1}</div>
          ))}
        </div>
      </div>
    </div>
  )
}