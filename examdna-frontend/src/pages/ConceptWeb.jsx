/**
 * @license
 * Copyright (c) 2024 ExamDNA. All rights reserved.
 */
import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function ConceptWeb() {
  const navigate = useNavigate()
  const containerRef = useRef(null)
  const svgRef = useRef(null)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [subject, setSubject] = useState('Physics')
  const [d3Loaded, setD3Loaded] = useState(false)

  // Load D3 from CDN
  useEffect(() => {
    const script = document.createElement('script')
    script.src = 'https://d3js.org/d3.v7.min.js'
    script.async = true
    script.onload = () => setD3Loaded(true)
    document.head.appendChild(script)
    return () => {
      document.head.removeChild(script)
    }
  }, [])

  useEffect(() => {
    setLoading(true)
    api.get(`/api/analytics/concept-web?subject=${subject}`)
      .then(res => { setData(res.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [subject])

  useEffect(() => {
    if (!d3Loaded || !data || !svgRef.current) return

    const d3 = window.d3
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const width = containerRef.current.clientWidth || 800
    const height = 500

    const simulation = d3.forceSimulation(data.nodes)
      .force('link', d3.forceLink(data.links).id(d => d.id).distance(100))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))

    const link = svg.append('g')
      .attr('stroke', '#475569')
      .attr('stroke-opacity', 0.6)
      .selectAll('line')
      .data(data.links)
      .join('line')
      .attr('stroke-width', 2)

    const node = svg.append('g')
      .selectAll('g')
      .data(data.nodes)
      .join('g')
      .call(d3.drag()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended))

    // Node circles
    node.append('circle')
      .attr('r', d => d.id === data.bottleneck ? 25 : 20)
      .attr('fill', d => {
        if (d.id === data.bottleneck) return '#f59e0b' // Bottleneck orange
        if (d.mastery >= 70) return '#22c55e'
        if (d.mastery >= 40) return '#f59e0b'
        return '#ef4444'
      })
      .attr('stroke', '#0a0a1a')
      .attr('stroke-width', 2)
      .style('filter', d => d.id === data.bottleneck ? 'drop-shadow(0 0 8px #f59e0b)' : 'none')

    // Mastery labels inside circles
    node.append('text')
      .attr('dy', '.35em')
      .attr('text-anchor', 'middle')
      .attr('fill', 'white')
      .style('font-size', '10px')
      .style('font-weight', 'bold')
      .style('pointer-events', 'none')
      .text(d => `${d.mastery}%`)

    // Labels below circles
    node.append('text')
      .attr('dy', 35)
      .attr('text-anchor', 'middle')
      .attr('fill', '#94a3b8')
      .style('font-size', '11px')
      .style('font-weight', '500')
      .text(d => d.id)

    simulation.on('tick', () => {
      link
        .attr('x1', d => d.source.x)
        .attr('y1', d => d.source.y)
        .attr('x2', d => d.target.x)
        .attr('y2', d => d.target.y)

      node
        .attr('transform', d => `translate(${d.x},${d.y})`)
    })

    function dragstarted(event) {
      if (!event.active) simulation.alphaTarget(0.3).restart()
      event.subject.fx = event.subject.x
      event.subject.fy = event.subject.y
    }

    function dragged(event) {
      event.subject.fx = event.x
      event.subject.fy = event.y
    }

    function dragended(event) {
      if (!event.active) simulation.alphaTarget(0)
      event.subject.fx = null
      event.subject.fy = null
    }

  }, [d3Loaded, data])

  const pageStyle = {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0a0a1a 0%, #0d1117 100%)',
    color: '#e2e8f0', fontFamily: "'DM Sans', sans-serif"
  }
  const glass = {
    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '18px'
  }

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
          <span style={{ color: '#475569', fontWeight: '400', marginLeft: '8px', fontSize: '13px' }}>— Concept Web</span>
        </span>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <select value={subject} onChange={e => setSubject(e.target.value)} style={{
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
            color: '#e2e8f0', padding: '6px 12px', borderRadius: '8px', fontSize: '13px', outline: 'none'
          }}>
            <option value="Physics">Physics</option>
            <option value="Chemistry">Chemistry</option>
            <option value="Maths">Maths</option>
          </select>
          <button onClick={() => navigate('/dashboard')} style={{
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
            color: '#64748b', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px'
          }}>← Dashboard</button>
        </div>
      </nav>

      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '32px 24px' }}>

        {/* Header */}
        <div style={{ marginBottom: '28px' }}>
          <p style={{ fontSize: '12px', color: '#818cf8', fontWeight: '600', letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 6px' }}>Dependency Mapping</p>
          <h1 style={{ fontSize: '28px', fontWeight: '700', margin: '0 0 6px' }}>Concept Dependency Web 🕸️</h1>
          <p style={{ fontSize: '14px', color: '#475569', margin: 0 }}>
            Visual map of how concepts are linked. Master the <b>Bottleneck</b> concept to unlock multiple other topics.
          </p>
        </div>

        {/* Legend & Bottleneck Info */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '20px', marginBottom: '24px' }}>
          <div style={{ ...glass, padding: '20px' }}>
            <h3 style={{ fontSize: '13px', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '12px' }}>Legend</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#22c55e' }} />
                <span style={{ fontSize: '12px', color: '#cbd5e1' }}>Strong (&gt;70% Mastery)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#f59e0b' }} />
                <span style={{ fontSize: '12px', color: '#cbd5e1' }}>Needs Practice (40-70%)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ef4444' }} />
                <span style={{ fontSize: '12px', color: '#cbd5e1' }}>Weak (&lt;40% Mastery)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px' }}>
                <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: '#f59e0b', boxShadow: '0 0 5px #f59e0b' }} />
                <span style={{ fontSize: '12px', color: '#fca5a5', fontWeight: '700' }}>🔥 Critical Bottleneck</span>
              </div>
            </div>
          </div>

          <div style={{ ...glass, padding: '20px', background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.2)' }}>
            <h3 style={{ fontSize: '13px', fontWeight: '700', color: '#f59e0b', textTransform: 'uppercase', marginBottom: '8px' }}>🎯 Bottleneck Detector</h3>
            {data?.bottleneck ? (
              <div>
                <p style={{ fontSize: '18px', fontWeight: '700', color: '#e2e8f0', margin: '0 0 4px' }}>{data.bottleneck}</p>
                <p style={{ fontSize: '13px', color: '#94a3b8', lineHeight: 1.4, margin: 0 }}>
                  This concept is a foundation for multiple other topics in {subject}. Mastery here will make related topics much easier to learn.
                </p>
                <button onClick={() => navigate('/practice', { state: { subject, topic: data.bottleneck } })} style={{
                  marginTop: '12px', background: '#f59e0b', color: 'white', border: 'none',
                  padding: '8px 18px', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer'
                }}>Practice Now 🚀</button>
              </div>
            ) : (
              <p style={{ fontSize: '13px', color: '#475569', fontStyle: 'italic' }}>
                {loading ? 'Analyzing...' : 'No major bottlenecks detected. Keep maintaining your current pace!'}
              </p>
            )}
          </div>
        </div>

        {/* Graph Container */}
        <div ref={containerRef} style={{
          ...glass, height: '500px', position: 'relative', overflow: 'hidden',
          background: 'rgba(255,255,255,0.02)', padding: '0'
        }}>
          {loading && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(10,10,26,0.5)', zIndex: 10 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '32px', marginBottom: '8px', animation: 'spin 2s linear infinite', display: 'inline-block' }}>🕸️</div>
                <p style={{ color: '#6366f1', fontSize: '14px' }}>Building concept map...</p>
              </div>
            </div>
          )}
          {data?.nodes?.length === 0 && !loading && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <p style={{ color: '#475569' }}>No dependency data found for {subject}.</p>
            </div>
          )}
          <svg ref={svgRef} width="100%" height="100%" style={{ cursor: 'grab' }} />
        </div>

        <p style={{ marginTop: '16px', fontSize: '12px', color: '#475569', textAlign: 'center' }}>
          Drag nodes to explore. Hover to see connections. Mastery is calculated based on your quiz accuracy.
        </p>

      </div>
      <style>{`
        @keyframes spin { from {transform: rotate(0deg)} to {transform: rotate(360deg)} }
      `}</style>
    </div>
  )
}
