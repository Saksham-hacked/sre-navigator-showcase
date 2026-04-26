import { useState, useEffect, useRef } from 'react'
import { useInView } from '../../hooks/useInView'
import './TrainingJourney.css'

const PHASES = [
  {
    id: 'garbage',
    label: 'Garbage Actions',
    steps: [0, 60],
    yRange: [-0.05, 0.12],
    color: '#FF3131',
    desc: 'Model outputs malformed text. Fallback escalation fires (highest-severity = always wrong by design). Reward: ~0.0–0.10',
    code: '# fallback: escalate highest-severity alert\n# (always wrong — reward signal: pure negative)',
  },
  {
    id: 'format',
    label: 'Format Learning',
    steps: [60, 160],
    yRange: [0.10, 0.30],
    color: '#FF6B35',
    desc: 'Model learns to emit valid ACTION: INVESTIGATE / ESCALATE format. Starts scoring occasionally. Reward: ~0.1–0.3',
    code: 'ACTION: INVESTIGATE alert_3\n# Valid format = no longer penalized for parse errors',
  },
  {
    id: 'strategy',
    label: 'Strategy Learning',
    steps: [160, 310],
    yRange: [0.25, 0.50],
    color: '#FFD600',
    desc: 'Model discovers INVESTIGATE-before-ESCALATE pattern. Partial credit (+0.2) guides it. Reward: ~0.25–0.5',
    code: '# Model learns: investigate first, then escalate\n# Reward: +0.2 for hitting the root during exploration',
  },
  {
    id: 'tracing',
    label: 'Edge Tracing',
    steps: [310, 500],
    yRange: [0.45, 0.78],
    color: '#00E676',
    desc: 'Model follows upstream edges systematically. Correctly identifies root from topology. Reward: ~0.5–0.8+',
    code: '# Investigate → follow upstream_deps → find root\n# Escalate correctly → +1.0 base + efficiency bonus',
  },
]

// Generate fake training data
function genData() {
  const pts = []
  let prev = 0.05
  PHASES.forEach(({ steps: [s, e], yRange: [y0, y1] }) => {
    const len = e - s
    for (let i = 0; i < len; i++) {
      const t = i / len
      const target = y0 + (y1 - y0) * t
      const noise = (Math.random() - 0.5) * 0.06
      prev = Math.max(-0.2, Math.min(1, prev * 0.8 + target * 0.2 + noise))
      pts.push({ step: s + i, reward: prev })
    }
  })
  return pts
}

const ALL_DATA = genData()
const W = 700, H = 260
const PAD = { t: 20, r: 20, b: 40, l: 50 }
const CHART_W = W - PAD.l - PAD.r
const CHART_H = H - PAD.t - PAD.b
const MAX_STEP = 500
const Y_MIN = -0.2, Y_MAX = 1.0

function toX(step) { return PAD.l + (step / MAX_STEP) * CHART_W }
function toY(r) { return PAD.t + CHART_H - ((r - Y_MIN) / (Y_MAX - Y_MIN)) * CHART_H }

export default function TrainingJourney() {
  const [ref, visible] = useInView(0.1)
  const [progress, setProgress] = useState(0) // 0–500 steps revealed
  const [playing, setPlaying] = useState(false)
  const [activePhase, setActivePhase] = useState(null)
  const rafRef = useRef(null)
  const startRef = useRef(null)

  useEffect(() => {
    if (!visible) return
    // Auto-start once visible
    const t = setTimeout(() => setPlaying(true), 600)
    return () => clearTimeout(t)
  }, [visible])

  useEffect(() => {
    if (!playing) return
    const speed = 2.5 // steps per frame

    function tick(ts) {
      if (!startRef.current) startRef.current = ts
      setProgress(p => {
        const next = Math.min(500, p + speed)
        if (next >= 500) { setPlaying(false); return 500 }
        return next
      })
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      startRef.current = null
    }
  }, [playing])

  function handleRestart() {
    setProgress(0)
    setTimeout(() => setPlaying(true), 100)
  }

  const visibleData = ALL_DATA.filter(d => d.step <= progress)

  // Build SVG path
  const pathD = visibleData.length > 1
    ? 'M ' + visibleData.map(d => `${toX(d.step).toFixed(1)},${toY(d.reward).toFixed(1)}`).join(' L ')
    : ''

  // Current phase
  const curPhase = PHASES.find(p => progress >= p.steps[0] && progress < p.steps[1]) || PHASES[PHASES.length - 1]

  return (
    <section id="training" ref={ref}>
      <div className={`section-wrapper reveal ${visible ? 'visible' : ''}`}>
        <div className="section-label">// 07 — Learning Progression</div>
        <h2 className="section-title">Training<br /><span style={{ color: 'var(--yellow)' }}>Journey</span></h2>
        <p className="section-desc">
          Four distinct phases from random garbage to systematic edge-tracing.
          Watch the reward curve evolve as the model discovers topology traversal.
        </p>

        {/* Chart */}
        <div className="tj-chart-wrap nb-card">
          <div className="tj-chart-header">
            <span className="nb-tag" style={{ background: curPhase.color, color: curPhase.id === 'format' || curPhase.id === 'garbage' ? '#fff' : '#000' }}>
              {curPhase.label}
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: '#666' }}>
              step {Math.round(progress)} / 500
            </span>
            <button
              className="nb-btn"
              style={{ marginLeft: 'auto', padding: '0.3rem 0.75rem', fontSize: '0.7rem' }}
              onClick={playing ? () => setPlaying(false) : (progress >= 500 ? handleRestart : () => setPlaying(true))}
            >
              {playing ? '⏸ Pause' : progress >= 500 ? '↺ Replay' : '▶ Play'}
            </button>
          </div>

          <svg viewBox={`0 0 ${W} ${H}`} className="tj-svg" preserveAspectRatio="xMidYMid meet">
            {/* Phase backgrounds */}
            {PHASES.map(p => (
              <rect
                key={p.id}
                x={toX(p.steps[0])} y={PAD.t}
                width={toX(p.steps[1]) - toX(p.steps[0])}
                height={CHART_H}
                fill={p.color}
                opacity={activePhase === p.id ? 0.18 : 0.06}
                style={{ cursor: 'pointer', transition: 'opacity 0.2s' }}
                onMouseEnter={() => setActivePhase(p.id)}
                onMouseLeave={() => setActivePhase(null)}
              />
            ))}

            {/* Y gridlines */}
            {[-0.1, 0, 0.2, 0.4, 0.6, 0.8, 1.0].map(v => (
              <g key={v}>
                <line
                  x1={PAD.l} y1={toY(v)} x2={W - PAD.r} y2={toY(v)}
                  stroke="#ddd" strokeWidth="1" strokeDasharray={v === 0 ? '0' : '4 3'}
                />
                <text x={PAD.l - 6} y={toY(v) + 4} textAnchor="end"
                  fill="#888" fontSize="10" fontFamily="monospace">
                  {v.toFixed(1)}
                </text>
              </g>
            ))}

            {/* Zero line */}
            <line x1={PAD.l} y1={toY(0)} x2={W - PAD.r} y2={toY(0)}
              stroke="#999" strokeWidth="1.5" />

            {/* Phase labels */}
            {PHASES.map(p => {
              const midX = toX((p.steps[0] + p.steps[1]) / 2)
              return (
                <text key={p.id} x={midX} y={H - 8} textAnchor="middle"
                  fill={p.color} fontSize="9.5" fontFamily="monospace" fontWeight="700">
                  {p.label.split(' ')[0]}
                </text>
              )
            })}

            {/* Phase dividers */}
            {PHASES.slice(1).map(p => (
              <line key={p.id + 'div'}
                x1={toX(p.steps[0])} y1={PAD.t}
                x2={toX(p.steps[0])} y2={PAD.t + CHART_H}
                stroke="#ccc" strokeWidth="1.5" strokeDasharray="6 3"
              />
            ))}

            {/* Reward line */}
            {pathD && (
              <path d={pathD} fill="none" stroke="var(--black)" strokeWidth="2.5"
                strokeLinejoin="round" strokeLinecap="round" />
            )}

            {/* Current dot */}
            {visibleData.length > 0 && (() => {
              const last = visibleData[visibleData.length - 1]
              return (
                <circle cx={toX(last.step)} cy={toY(last.reward)} r={5}
                  fill={curPhase.color} stroke="var(--black)" strokeWidth="2" />
              )
            })()}
          </svg>
        </div>

        {/* Phase cards */}
        <div className="tj-phases">
          {PHASES.map((p, i) => {
            const isActive = activePhase === p.id || curPhase.id === p.id
            const isPast = progress >= p.steps[1]
            return (
              <div
                key={p.id}
                className={`tj-phase-card ${isActive ? 'active' : ''} ${isPast ? 'past' : ''}`}
                style={{ '--ph-color': p.color }}
                onMouseEnter={() => setActivePhase(p.id)}
                onMouseLeave={() => setActivePhase(null)}
              >
                <div className="tj-phase-step-range">
                  Steps {p.steps[0]}–{p.steps[1]}
                </div>
                <div className="tj-phase-name" style={{ color: p.color }}>{p.label}</div>
                <div className="tj-phase-desc">{p.desc}</div>
                <pre className="tj-phase-code">{p.code}</pre>
              </div>
            )
          })}
        </div>

        {/* Expectations table */}
        <div className="tj-table nb-card">
          <div className="section-label" style={{ marginBottom: '0.75rem' }}>Expected reward ranges by phase</div>
          <div className="tj-table-grid">
            <div className="tj-table-header">Phase</div>
            <div className="tj-table-header">Steps</div>
            <div className="tj-table-header">Expected Mean Reward</div>
            {PHASES.map(p => (
              <>
                <div key={p.id + 'name'} className="tj-table-cell" style={{ color: p.color, fontWeight: 700 }}>{p.label}</div>
                <div key={p.id + 'step'} className="tj-table-cell mono">{p.steps[0]}–{p.steps[1]}</div>
                <div key={p.id + 'range'} className="tj-table-cell mono">{p.yRange[0].toFixed(2)} – {p.yRange[1].toFixed(2)}</div>
              </>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
