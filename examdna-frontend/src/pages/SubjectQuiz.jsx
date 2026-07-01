/**
 * @license
 * Copyright (c) 2024 ExamDNA. All rights reserved.
 * This code is the property of ExamDNA. Unauthorized copying,
 * distribution, or modification is strictly prohibited.
 */
import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import api from '../api'

const aiApi = async (endpoint, body) => {
  const AI_URL = import.meta.env.VITE_AI_URL || 'http://localhost:8001'
  const res = await fetch(`${AI_URL}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  if (!res.ok) throw new Error('AI Service Error')
  return res.json()
}

const SUBJECTS = [
  { name: 'All', icon: '🌟', color: '#6366f1', grad: 'linear-gradient(135deg,#6366f1,#8b5cf6)' },
  { name: 'Physics', icon: '⚛️', color: '#06b6d4', grad: 'linear-gradient(135deg,#0891b2,#06b6d4)' },
  { name: 'Chemistry', icon: '🧪', color: '#8b5cf6', grad: 'linear-gradient(135deg,#7c3aed,#a855f7)' },
  { name: 'Maths', icon: '📐', color: '#f59e0b', grad: 'linear-gradient(135deg,#d97706,#f59e0b)' },
]

export default function SubjectQuiz() {
  const navigate = useNavigate()
  const location = useLocation()

  const [screen, setScreen] = useState('select') // select | quiz | result
  const [selectedSubject, setSelectedSubject] = useState(null)

 useEffect(() => {
  if (location.state?.subject) {
    setSelectedSubject(location.state.subject)
  // Stay on select screen — do not auto-start quiz
  }
}, [])
  const [questionCount, setQuestionCount] = useState(10)
  const [questions, setQuestions] = useState([])
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState(null)
  const [answered, setAnswered] = useState(false)
  const [answers, setAnswers] = useState([])
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [timeLeft, setTimeLeft] = useState(0)
  const [aiExplanation, setAiExplanation] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [hint, setHint] = useState(null)
  const [hintLoading, setHintLoading] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => {
    if (screen !== 'quiz') return
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); return 0 }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [screen])

  const startQuiz = async () => {
    if (!selectedSubject) return
    setLoading(true)
    try {
      let res
      if (selectedSubject === 'All') {
        res = await api.get(`/api/quiz/questions/random/${questionCount}`)
      } else {
        res = await api.get(`/api/quiz/questions/subject/${selectedSubject}`)
      }
      const allQ = res.data
      if (!allQ || allQ.length === 0) {
        alert('No questions found for this subject! Please try another subject.')
        setLoading(false)
        return
      }
      const shuffled = [...allQ].sort(() => Math.random() - 0.5).slice(0, questionCount)
      setQuestions(shuffled)
      setTimeLeft(shuffled.length * 60)
      setCurrent(0)
      setAnswers([])
      setSelected(null)
      setAnswered(false)
      setAiExplanation(null)
      setHint(null)
      setScreen('quiz')
    } catch (error) {
      console.error('Start Quiz Error:', error)
      alert('Questions load nahi hue! Backend check karein.')
    }
    setLoading(false)
  }

  const checkAnswer = async () => {
    if (!selected || answered) return
    setAnswered(true)
    const q = questions[current]
    if (selected !== q.correctAnswer) {
      setAiLoading(true)
      try {
        const data = await aiApi('/api/ai/why', {
          question_text: q.questionText,
          correct_answer: q.correctAnswer,
          selected_answer: selected,
          subject: q.subject,
          topic: q.topic
        })
        setAiExplanation(data)
      } catch (err) {
        console.error('AI Explanation Error:', err)
      } finally {
        setAiLoading(false)
      }
    }
  }

  const getHint = async () => {
    setHintLoading(true)
    try {
      const q = questions[current]
      const data = await aiApi('/api/ai/hint', {
        question_text: q.questionText,
        subject: q.subject,
        topic: q.topic
      })
      setHint(data.hint)
    } catch (err) {
      console.error('AI Hint Error:', err)
      alert('Could not get AI hint.')
    } finally {
      setHintLoading(false)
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
    setAiExplanation(null)
    setHint(null)

    if (current + 1 < questions.length) {
      setCurrent(c => c + 1)
    } else {
      clearInterval(timerRef.current)
      setLoading(true)
      try {
        const res = await api.post('/api/quiz/submit', newAnswers)
        setResult(res.data)
        setScreen('result')
      } catch (err) {
        console.error('Submission Error:', err)
        alert('Could not submit quiz! Your session may have expired. Please log in and try again.')
      } finally {
        setLoading(false)
      }
    }
  }

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  const getOptionStyle = (key) => {
    const base = {
      width: '100%', textAlign: 'left', padding: '14px 18px', borderRadius: '14px',
      border: '1px solid', cursor: answered ? 'default' : 'pointer',
      display: 'flex', alignItems: 'center', gap: '12px',
      fontSize: '14px', fontWeight: '500', transition: 'all 0.2s', marginBottom: '10px',
      background: 'none'
    }
    const q = questions[current]
    if (!answered) return selected === key
      ? { ...base, background: 'rgba(99,102,241,0.2)', borderColor: '#6366f1', color: '#a5b4fc' }
      : { ...base, background: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.08)', color: '#cbd5e1' }
    if (key === q.correctAnswer) return { ...base, background: 'rgba(34,197,94,0.15)', borderColor: '#22c55e', color: '#86efac' }
    if (key === selected) return { ...base, background: 'rgba(239,68,68,0.15)', borderColor: '#ef4444', color: '#fca5a5' }
    return { ...base, background: 'rgba(255,255,255,0.02)', borderColor: 'rgba(255,255,255,0.05)', color: '#475569' }
  }

  const pageStyle = {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0a0a1a 0%, #0d1117 100%)',
    color: '#e2e8f0', fontFamily: "'DM Sans', sans-serif"
  }

  const navStyle = {
    background: 'rgba(10,10,26,0.9)', backdropFilter: 'blur(20px)',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
    padding: '0 24px', height: '60px',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between'
  }

  // ─── SCREEN 1: Subject Select ───────────────────────
  if (screen === 'select') return (
    <div style={pageStyle}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Mono:wght@700&display=swap" rel="stylesheet" />
      <nav style={navStyle}>
        <span style={{ fontFamily: "'Space Mono',monospace", fontSize: '15px', fontWeight: '700' }}>
          Exam<span style={{ color: '#818cf8' }}>DNA</span>
          <span style={{ color: '#475569', fontWeight: '400', marginLeft: '8px', fontSize: '13px' }}>— Practice</span>
        </span>
        <button onClick={() => navigate('/dashboard')} style={{
          background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
          color: '#64748b', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px'
        }}>← Dashboard</button>
      </nav>

      <div style={{ maxWidth: '700px', margin: '0 auto', padding: '40px 24px' }}>
        <div style={{ marginBottom: '36px' }}>
          <p style={{ fontSize: '12px', color: '#6366f1', fontWeight: '600', letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 6px' }}>Smart Practice</p>
          <h1 style={{ fontSize: '30px', fontWeight: '700', margin: '0 0 6px' }}>Choose Your Subject 📚</h1>
          <p style={{ fontSize: '14px', color: '#475569', margin: 0 }}>Choose a subject and start your AI-powered quiz</p>
        </div>

        {/* Subject Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '28px' }}>
          {SUBJECTS.map(s => (
            <div key={s.name} onClick={() => setSelectedSubject(s.name)}
              style={{
                padding: '24px', borderRadius: '18px', cursor: 'pointer',
                background: selectedSubject === s.name ? `${s.color}15` : 'rgba(255,255,255,0.03)',
                border: `2px solid ${selectedSubject === s.name ? s.color : 'rgba(255,255,255,0.06)'}`,
                transition: 'all 0.2s', position: 'relative', overflow: 'hidden'
              }}>
              {selectedSubject === s.name && (
                <div style={{
                  position: 'absolute', top: '10px', right: '10px',
                  width: '20px', height: '20px', borderRadius: '50%',
                  background: s.color, display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: '11px'
                }}>✓</div>
              )}
              <div style={{ fontSize: '36px', marginBottom: '10px' }}>{s.icon}</div>
              <div style={{ fontSize: '16px', fontWeight: '700', color: selectedSubject === s.name ? s.color : '#e2e8f0' }}>{s.name}</div>
              <div style={{ fontSize: '12px', color: '#475569', marginTop: '3px' }}>
                {s.name === 'All' ? 'Mixed questions' : `${s.name} questions`}
              </div>
            </div>
          ))}
        </div>

        {/* Question Count */}
        <div style={{
          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '16px', padding: '20px', marginBottom: '24px'
        }}>
          <label style={{ fontSize: '13px', fontWeight: '600', color: '#94a3b8', display: 'block', marginBottom: '12px' }}>
            📝 How many questions? ({questionCount})
          </label>
          <input type="range" min="5" max="30" step="5" value={questionCount}
            onChange={e => setQuestionCount(parseInt(e.target.value))}
            style={{ width: '100%', accentColor: '#6366f1', cursor: 'pointer' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
            {[5, 10, 15, 20, 25, 30].map(n => (
              <span key={n} style={{
                fontSize: '11px', color: questionCount === n ? '#818cf8' : '#334155', fontWeight: questionCount === n ? '700' : '400'
              }}>{n}</span>
            ))}
          </div>
        </div>

        {/* Estimated Time */}
        {selectedSubject && (
          <div style={{
            background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)',
            borderRadius: '12px', padding: '14px 18px', marginBottom: '20px',
            display: 'flex', gap: '20px'
          }}>
            {[
              { label: 'Questions', val: questionCount },
              { label: 'Time', val: `${questionCount} min` },
              { label: 'Subject', val: selectedSubject },
            ].map((s, i) => (
              <div key={i}>
                <div style={{ fontSize: '11px', color: '#475569' }}>{s.label}</div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#a5b4fc', fontFamily: "'Space Mono',monospace" }}>{s.val}</div>
              </div>
            ))}
          </div>
        )}

        {/* Start Button */}
        <button onClick={startQuiz} disabled={!selectedSubject || loading}
          style={{
            width: '100%', padding: '16px',
            background: selectedSubject ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'rgba(255,255,255,0.05)',
            border: 'none', borderRadius: '14px', color: selectedSubject ? 'white' : '#334155',
            fontSize: '15px', fontWeight: '700', cursor: selectedSubject ? 'pointer' : 'not-allowed',
            transition: 'all 0.2s'
          }}>
          {loading ? '⏳ Loading...' : `🚀 Start ${selectedSubject || ''} Quiz`}
        </button>
      </div>
    </div>
  )

  // ─── SCREEN 2: Result ───────────────────────────────
  if (screen === 'result') return (
    <div style={{ ...pageStyle, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Mono:wght@700&display=swap" rel="stylesheet" />
      <div style={{
        background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '24px', padding: '40px', maxWidth: '440px', width: '100%', textAlign: 'center'
      }}>
        <div style={{ fontSize: '64px', marginBottom: '16px' }}>
          {result?.score >= 70 ? '🎉' : result?.score >= 40 ? '👍' : '💪'}
        </div>
        <h2 style={{ fontSize: '26px', fontWeight: '700', margin: '0 0 6px' }}>Quiz Complete!</h2>
        <p style={{ color: '#475569', fontSize: '13px', marginBottom: '20px' }}>{selectedSubject} — {questionCount} questions</p>
        <div style={{
          background: 'linear-gradient(135deg,rgba(99,102,241,0.2),rgba(139,92,246,0.15))',
          border: '1px solid rgba(99,102,241,0.3)', borderRadius: '18px', padding: '28px', marginBottom: '24px'
        }}>
          <p style={{ fontSize: '13px', color: '#818cf8', margin: '0 0 8px' }}>Your Score</p>
          <p style={{ fontSize: '56px', fontWeight: '700', color: '#a78bfa', margin: 0, fontFamily: 'monospace' }}>{result?.score}%</p>
          <p style={{ fontSize: '14px', color: '#64748b', margin: '8px 0 0' }}>{result?.correct} / {result?.total} correct</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={() => { setScreen('select'); setResult(null) }}
            style={{ flex: 1, padding: '12px', background: 'rgba(99,102,241,0.2)', border: '1px solid rgba(99,102,241,0.3)', color: '#a5b4fc', borderRadius: '12px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>
            New Quiz 🔄
          </button>
          <button onClick={() => navigate('/dashboard')}
            style={{ flex: 1, padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: '#94a3b8', borderRadius: '12px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>
            Dashboard 🏠
          </button>
        </div>
      </div>
    </div>
  )

  // ─── SCREEN 3: Quiz ─────────────────────────────────
  const q = questions[current]
  const options = [
    { key: 'A', text: q?.optiona || q?.optionA },
    { key: 'B', text: q?.optionb || q?.optionB },
    { key: 'C', text: q?.optionc || q?.optionC },
    { key: 'D', text: q?.optiond || q?.optionD },
  ]
  const progress = ((current + 1) / questions.length) * 100
  const subj = SUBJECTS.find(s => s.name === selectedSubject) || SUBJECTS[0]

  return (
    <div style={pageStyle}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Mono:wght@700&display=swap" rel="stylesheet" />
      <nav style={navStyle}>
        <span style={{ fontFamily: "'Space Mono',monospace", fontSize: '15px', fontWeight: '700' }}>
          Exam<span style={{ color: '#818cf8' }}>DNA</span>
          <span style={{ fontSize: '13px', fontWeight: '400', color: '#475569', marginLeft: '8px' }}>
            — {subj.icon} {selectedSubject}
          </span>
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            fontFamily: "'Space Mono',monospace", fontSize: '14px', fontWeight: '700',
            padding: '6px 14px', borderRadius: '10px',
            background: timeLeft < 60 ? 'rgba(239,68,68,0.2)' : 'rgba(99,102,241,0.15)',
            border: `1px solid ${timeLeft < 60 ? 'rgba(239,68,68,0.4)' : 'rgba(99,102,241,0.3)'}`,
            color: timeLeft < 60 ? '#fca5a5' : '#a5b4fc'
          }}>⏱ {formatTime(timeLeft)}</div>
          <button onClick={() => setScreen('select')} style={{
            background: 'none', border: '1px solid rgba(255,255,255,0.08)',
            color: '#64748b', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px'
          }}>✕ Exit</button>
        </div>
      </nav>

      {/* Progress */}
      <div style={{ height: '3px', background: 'rgba(255,255,255,0.06)' }}>
        <div style={{ height: '3px', background: subj.grad, width: `${progress}%`, transition: 'width 0.3s' }} />
      </div>

      <div style={{ maxWidth: '700px', margin: '0 auto', padding: '28px 24px' }}>

        {/* Info */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <span style={{ fontSize: '13px', color: '#475569' }}>
            Question {current + 1} of {questions.length}
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[q?.subject, q?.topic, `Level ${q?.difficulty}`].map((tag, i) => (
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
          <p style={{ fontSize: '16px', fontWeight: '500', lineHeight: 1.6, margin: 0 }}>{q?.questionText}</p>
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
                    selected === opt.key ? '#818cf8' : '#64748b'
              }}>{opt.key}</span>
              {opt.text}
              {answered && opt.key === q.correctAnswer && <span style={{ marginLeft: 'auto' }}>✅</span>}
              {answered && opt.key === selected && opt.key !== q.correctAnswer && <span style={{ marginLeft: 'auto' }}>❌</span>}
            </button>
          ))}
        </div>

        {/* Hint */}
        {!answered && (
          <div style={{ marginBottom: '14px' }}>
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
              }}>💡 {hint}</div>
            )}
          </div>
        )}

        {/* Check / Next */}
        {!answered ? (
          <button onClick={checkAnswer} disabled={!selected} style={{
            width: '100%', padding: '14px',
            background: selected ? subj.grad : 'rgba(255,255,255,0.05)',
            border: 'none', borderRadius: '14px',
            color: selected ? 'white' : '#334155',
            fontSize: '15px', fontWeight: '600',
            cursor: selected ? 'pointer' : 'not-allowed'
          }}>Check Answer ✓</button>
        ) : (
          <div>
            {aiLoading && (
              <div style={{
                padding: '16px', background: 'rgba(99,102,241,0.08)',
                border: '1px solid rgba(99,102,241,0.2)', borderRadius: '14px',
                marginBottom: '12px', color: '#818cf8', fontSize: '14px', textAlign: 'center'
              }}>🤖 AI explanation generate ho rahi hai...</div>
            )}
            {aiExplanation && (
              <div style={{
                padding: '20px', background: 'rgba(99,102,241,0.08)',
                border: '1px solid rgba(99,102,241,0.25)', borderRadius: '16px', marginBottom: '12px'
              }}>
                <p style={{ fontSize: '12px', fontWeight: '700', color: '#818cf8', margin: '0 0 12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>🤖 AI Explanation</p>
                <div style={{ marginBottom: '10px' }}>
                  <p style={{ fontSize: '12px', color: '#6366f1', fontWeight: '600', margin: '0 0 4px' }}>✅ Why correct:</p>
                  <p style={{ fontSize: '14px', color: '#c7d2fe', lineHeight: 1.6, margin: 0 }}>{aiExplanation.explanation}</p>
                </div>
                <div style={{ padding: '10px 14px', background: 'rgba(239,68,68,0.08)', borderRadius: '10px', border: '1px solid rgba(239,68,68,0.15)', marginBottom: '8px' }}>
                  <p style={{ fontSize: '12px', color: '#f87171', fontWeight: '600', margin: '0 0 4px' }}>⚠️ Misconception:</p>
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
                border: '1px solid rgba(34,197,94,0.25)', borderRadius: '14px', marginBottom: '12px',
                color: '#86efac', fontSize: '14px', fontWeight: '500'
              }}>🎉 Sahi jawab! Bahut badhiya!</div>
            )}
            <button onClick={handleNext} style={{
              width: '100%', padding: '14px', background: subj.grad,
              border: 'none', borderRadius: '14px', color: 'white',
              fontSize: '15px', fontWeight: '600', cursor: 'pointer'
            }}>
              {current + 1 === questions.length ? 'Submit Quiz 🎯' : 'Next Question →'}
            </button>
          </div>
        )}

        {/* Dots */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '20px', justifyContent: 'center' }}>
          {questions.map((_, i) => (
            <div key={i} style={{
              width: '28px', height: '28px', borderRadius: '8px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '11px', fontWeight: '600',
              background: i === current ? subj.color : i < current ? 'rgba(34,197,94,0.3)' : 'rgba(255,255,255,0.05)',
              color: i === current ? 'white' : i < current ? '#86efac' : '#475569',
              border: `1px solid ${i === current ? subj.color : 'rgba(255,255,255,0.06)'}`
            }}>{i + 1}</div>
          ))}
        </div>
      </div>
    </div>
  )
}