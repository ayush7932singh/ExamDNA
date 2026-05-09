/**
 * @license
 * Copyright (c) 2024 ExamDNA. All rights reserved.
 */
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function TeacherDashboard() {
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/analytics/teacher')
      .then(res => { setData(res.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const pageStyle = {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0a0a1a 0%, #0d1117 100%)',
    color: '#e2e8f0', fontFamily: "'DM Sans', sans-serif"
  }
  const glass = {
    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '18px'
  }

  if (loading) return (
    <div style={{ ...pageStyle, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>👨‍🏫</div>
        <p style={{ color: '#6366f1' }}>Loading class analytics...</p>
      </div>
    </div>
  )

  return (
    <div style={pageStyle}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Mono:wght@700&display=swap" rel="stylesheet" />

      <nav style={{
        background: 'rgba(10,10,26,0.9)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        padding: '0 24px', height: '60px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
      }}>
        <span style={{ fontFamily: "'Space Mono',monospace", fontSize: '15px', fontWeight: '700' }}>
          Exam<span style={{ color: '#818cf8' }}>DNA</span>
          <span style={{ color: '#475569', fontWeight: '400', marginLeft: '8px', fontSize: '13px' }}>— Teacher Dashboard</span>
        </span>
        <button onClick={() => navigate('/dashboard')} style={{
          background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
          color: '#64748b', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px'
        }}>← Dashboard</button>
      </nav>

      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '32px 24px' }}>

        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <p style={{ fontSize: '12px', color: '#8b5cf6', fontWeight: '600', letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 6px' }}>Batch Performance</p>
          <h1 style={{ fontSize: '30px', fontWeight: '700', margin: '0 0 8px' }}>Class-Wide Analytics 👨‍🏫</h1>
          <p style={{ fontSize: '14px', color: '#475569', margin: 0 }}>
            Overview of how your students are performing across all topics. Identify class-wide weak areas to target in next lecture.
          </p>
        </div>

        {/* Stats Summary */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '14px', marginBottom: '28px' }}>
          {[
            { label: 'Total Students', value: data?.totalStudents || 0, icon: '👥', color: '#6366f1' },
            { label: 'Avg Attendance', value: '84%', icon: '📅', color: '#22c55e' },
            { label: 'Critical Topics', value: data?.hardestTopics?.length || 0, icon: '⚠️', color: '#ef4444' },
            { label: 'Active Quizzes', value: '12', icon: '📝', color: '#06b6d4' },
          ].map((s, i) => (
            <div key={i} style={{ ...glass, padding: '20px' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>{s.icon}</div>
              <div style={{ fontSize: '20px', fontWeight: '700', color: s.color, fontFamily: "'Space Mono',monospace" }}>{s.value}</div>
              <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Hardest Topics Table */}
        <div style={{ ...glass, padding: '24px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 20px' }}>
            🔴 Top 15 Most Missed Topics (Class-Wide)
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <th style={{ padding: '12px', fontSize: '12px', color: '#64748b' }}>Subject</th>
                  <th style={{ padding: '12px', fontSize: '12px', color: '#64748b' }}>Topic</th>
                  <th style={{ padding: '12px', fontSize: '12px', color: '#64748b' }}>Error Rate</th>
                  <th style={{ padding: '12px', fontSize: '12px', color: '#64748b' }}>Affected Students</th>
                  <th style={{ padding: '12px', fontSize: '12px', color: '#64748b' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {data?.hardestTopics?.length > 0 ? data.hardestTopics.map((t, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background 0.2s' }}>
                    <td style={{ padding: '16px 12px' }}>
                      <span style={{
                        fontSize: '11px', padding: '3px 8px', borderRadius: '4px',
                        background: t.subject === 'Physics' ? 'rgba(6,182,212,0.1)' : t.subject === 'Chemistry' ? 'rgba(139,92,246,0.1)' : 'rgba(245,158,11,0.1)',
                        color: t.subject === 'Physics' ? '#06b6d4' : t.subject === 'Chemistry' ? '#8b5cf6' : '#f59e0b',
                        fontWeight: '600'
                      }}>{t.subject}</span>
                    </td>
                    <td style={{ padding: '16px 12px', fontSize: '14px', fontWeight: '600', color: '#e2e8f0' }}>{t.topic}</td>
                    <td style={{ padding: '16px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '80px', height: '6px', background: 'rgba(255,255,255,0.04)', borderRadius: '3px' }}>
                          <div style={{ height: '100%', background: '#ef4444', borderRadius: '3px', width: `${t.classErrorRate}%` }} />
                        </div>
                        <span style={{ fontSize: '13px', fontWeight: '700', color: '#ef4444', fontFamily: "'Space Mono',monospace" }}>{t.classErrorRate}%</span>
                      </div>
                    </td>
                    <td style={{ padding: '16px 12px', fontSize: '14px', color: '#94a3b8' }}>{t.studentsAffected} students</td>
                    <td style={{ padding: '16px 12px' }}>
                      <button style={{
                        background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)',
                        color: '#a5b4fc', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '11px', fontWeight: '600'
                      }}>Create Revision Test</button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: '#475569' }}>No analytics data available yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  )
}
