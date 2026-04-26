import { useState, useEffect } from 'react'
import { useInView } from '../../hooks/useInView'
import './Curriculum.css'

const LEVELS = [
  {
    id: 'EASY',
    nodes: 6,
    depth: 2,
    decoys: 1,
    color: '#00E676',
    promoteAt: 0.65,
    demoteAt: null,
    description: 'Shallow chains, 1 decoy. Agent learns basic edge tracing.',
    icon: '🟢',
  },
  {
    id: 'MEDIUM',
    nodes: 8,
    depth: 3,
    decoys: 2,
    color: '#FFD600',
    promoteAt: 0.70,
    demoteAt: 0.25,
    description: 'Deeper chains, 2 decoys. Must differentiate real root vs. ghosts.',
    icon: '🟡',
  },
  {
    id: 'HARD',
    nodes: 10,
    depth: 4,
    decoys: 2,
    color: '#FF3131',
    promoteAt: null,
    demoteAt: 0.35,
    description: '10 alerts, budget still 3. Only 30% coverage. True planning required.',
    icon: '🔴',
  },
]

const SAMPLE_REWARDS = [
  [0.05, 0.10, 0.08, 0.12, 0.15, 0.09, 0.11, 0.07, 0.13, 0.10],  // EASY struggling
  [0.55, 0.60, 0.58, 0.62, 0.67, 0.65, 0.70, 0.68, 0.72, 0.69],  // hitting promote threshold
  [0.72, 0.75, 0.73, 0.78, 0.74, 0.71, 0.76, 0.79, 0.75, 0.77],  // HARD level
]

export default function Curriculum() {
  const [ref, visible] = useInView(0.1)
  const [currentLevel, setCurrentLevel] = useState(0)
  const [rolling, setRolling] = useState(0.10)
  const [animating, setAnimating] = useState(false)
  const [direction, setDirection] = useState(null)
  const [tickCount, setTickCount] = useState(0)

  // Tick the rolling reward up/down to simulate training
  useEffect(() => {
    if (!visible) return
    const id = setInterval(() => {
      setTickCount(t => t + 1)
      setRolling(r => {
        const target = currentLevel === 0 ? 0.42 : currentLevel === 1 ? 0.63 : 0.72
        const noise = (Math.random() - 0.5) * 0.04
        return Math.max(0, Math.min(1, r + (target - r) * 0.08 + noise))
      })
    }, 400)
    return () => clearInterval(id)
  }, [visible, currentLevel])

  function promote() {
    if (currentLevel >= LEVELS.length - 1 || animating) return
    setAnimating(true)
    setDirection('promote')
    setRolling(0.12)
    setTimeout(() => {
      setCurrentLevel(l => l + 1)
      setAnimating(false)
      setDirection(null)
    }, 650)
  }

  function demote() {
    if (currentLevel <= 0 || animating) return
    setAnimating(true)
    setDirection('demote')
    setRolling(0.12)
    setTimeout(() => {
      setCurrentLevel(l => l - 1)
      setAnimating(false)
      setDirection(null)
    }, 650)
  }

  function reset() {
    setCurrentLevel(0)
    setRolling(0.10)
    setAnimating(false)
    setDirection(null)
  }

  const level = LEVELS[currentLevel]
  const gaugePct = Math.max(0, Math.min(1, rolling))

  return (
    <section id="curriculum" ref={ref}>
      <div className={`section-wrapper reveal ${visible ? 'visible' : ''}`}>
        <div className="section-label">// 05 — Adaptive Difficulty</div>
        <h2 className="section-title">The<br /><span style={{ color: 'var(--yellow)' }}>Curriculum</span></h2>
        <p className="section-desc">
          The agent is promoted or demoted based on its rolling 50-episode average reward.
          It must genuinely master each tier before facing harder ones — and slipping back is possible.
        </p>

        {/* Road */}
        <div className="curr-road">
          {LEVELS.map((lv, i) => (
            <div key={lv.id} className="curr-road-step">
              <div
                className={`curr-road-node ${i === currentLevel ? 'active' : ''} ${i < currentLevel ? 'passed' : ''}`}
                style={{ '--lv-color': lv.color }}
              >
                <div className="curr-road-icon">{lv.icon}</div>
                <div className="curr-road-badge" style={{ background: lv.color, color: i === 0 ? '#000' : i === 1 ? '#000' : '#fff' }}>
                  {lv.id}
                </div>
                <div className="curr-road-meta">
                  <span>{lv.nodes} alerts</span>
                  <span>depth {lv.depth}</span>
                  <span>{lv.decoys} decoy{lv.decoys > 1 ? 's' : ''}</span>
                </div>
                {lv.promoteAt && (
                  <div className="curr-thresh promote">↑ {lv.promoteAt}</div>
                )}
                {lv.demoteAt && (
                  <div className="curr-thresh demote">↓ {lv.demoteAt}</div>
                )}
              </div>
              {i < LEVELS.length - 1 && (
                <div className={`curr-road-line ${i < currentLevel ? 'passed' : ''}`}>
                  <span>→</span>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="curr-panel">
          {/* Gauge */}
          <div className="curr-gauge-wrap">
            <div className="curr-gauge-title">
              Rolling avg reward · last 50 episodes · <strong style={{ color: level.color }}>{level.id}</strong>
            </div>
            <div className="curr-gauge">
              <div className="curr-gauge-track">
                <div
                  className="curr-gauge-fill"
                  style={{ width: `${gaugePct * 100}%`, background: level.color, transition: 'width 0.4s ease' }}
                />
                {level.promoteAt && (
                  <div className="curr-gauge-thresh-line" style={{ left: `${level.promoteAt * 100}%` }}>
                    <span className="curr-thresh-label top">↑{level.promoteAt}</span>
                  </div>
                )}
                {level.demoteAt && (
                  <div className="curr-gauge-thresh-line demote-line" style={{ left: `${level.demoteAt * 100}%` }}>
                    <span className="curr-thresh-label bottom">↓{level.demoteAt}</span>
                  </div>
                )}
              </div>
              <div className="curr-gauge-ticks">
                {[0, 0.25, 0.5, 0.75, 1.0].map(v => (
                  <span key={v}>{v.toFixed(2)}</span>
                ))}
              </div>
            </div>
            <div className="curr-gauge-reading" style={{ color: level.color }}>
              {rolling.toFixed(3)}
            </div>
          </div>

          {/* Active card */}
          <div
            className={`curr-active-card ${animating ? `anim-${direction}` : ''}`}
            style={{ '--card-accent': level.color, borderColor: level.color }}
          >
            <div className="curr-active-header">
              <span className="nb-tag" style={{ background: level.color, color: currentLevel === 2 ? '#fff' : '#000' }}>
                ACTIVE: {level.id}
              </span>
            </div>
            <p className="curr-active-desc">{level.description}</p>
            <div className="curr-active-stats">
              <div className="curr-stat"><span>Alerts</span><strong>{level.nodes}</strong></div>
              <div className="curr-stat"><span>Budget</span><strong style={{ color: 'var(--red)' }}>3 🔒</strong></div>
              <div className="curr-stat"><span>Decoys</span><strong>{level.decoys}</strong></div>
              <div className="curr-stat"><span>Min depth</span><strong>{level.depth}</strong></div>
            </div>
          </div>

          {/* Controls */}
          <div className="curr-controls">
            <button className="nb-btn red" onClick={demote} disabled={currentLevel === 0 || animating}>
              ← Demote
            </button>
            <button className="nb-btn white" onClick={reset} disabled={animating}>↺ Reset</button>
            <button className="nb-btn green" onClick={promote} disabled={currentLevel === LEVELS.length - 1 || animating}>
              Promote →
            </button>
          </div>
        </div>

        {/* Code */}
        <div className="curr-code nb-card">
          <div className="section-label" style={{ color: '#888', marginBottom: '0.5rem' }}>curriculum_tracker.py</div>
          <pre>{`if difficulty == "EASY"   and avg > 0.65: promote → MEDIUM
if difficulty == "MEDIUM" and avg > 0.70: promote → HARD
if difficulty == "HARD"   and avg < 0.35: demote  → MEDIUM
if difficulty == "MEDIUM" and avg < 0.25: demote  → EASY
# window_size = 50 episodes  |  thread_safe = True`}</pre>
        </div>
      </div>
    </section>
  )
}
