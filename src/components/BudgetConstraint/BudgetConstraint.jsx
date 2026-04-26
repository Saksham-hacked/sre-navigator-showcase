import { useEffect, useState } from 'react'
import { DIFFICULTY } from '../../data/constants'
import { useInView } from '../../hooks/useInView'
import './BudgetConstraint.css'

function DifficultyCard({ d, visible, index }) {
  const [animated, setAnimated] = useState(false)

  useEffect(() => {
    if (visible) {
      const t = setTimeout(() => setAnimated(true), index * 200 + 300)
      return () => clearTimeout(t)
    }
  }, [visible, index])

  const coveragePct = Math.round((d.budget / d.nodes) * 100)
  const impossiblePct = 100 - coveragePct

  return (
    <div className="bc-card" style={{ '--accent': d.color }}>
      <div className="bc-card__header">
        <span className="bc-card__level" style={{ background: d.color }}>{d.level}</span>
        <span className="bc-card__nodes">{d.nodes} nodes</span>
      </div>

      <div className="bc-stats">
        <div className="bc-stat-row">
          <span className="bc-stat-key">Alerts:</span>
          <span className="bc-stat-val" style={{ color: d.color }}>{d.nodes}</span>
        </div>
        <div className="bc-stat-row">
          <span className="bc-stat-key">Budget</span>
          <span className="bc-stat-val budget-locked">3 🔒</span>
        </div>
        <div className="bc-stat-row">
          <span className="bc-stat-key">Decoys</span>
          <span className="bc-stat-val">{d.decoys}</span>
        </div>
        <div className="bc-stat-row">
          <span className="bc-stat-key">Min depth</span>
          <span className="bc-stat-val">{d.depth}</span>
        </div>
      </div>

      {/* Coverage bar */}
      <div className="bc-coverage-label">
        Max coverage without strategy: <strong>{coveragePct}%</strong>
      </div>
      <div className="bc-bar-wrap">
        <div
          className="bc-bar-fill"
          style={{
            width: animated ? `${coveragePct}%` : '0%',
            background: d.color,
          }}
        />
        <div
          className="bc-bar-impossible"
          style={{ width: animated ? `${impossiblePct}%` : '0%' }}
        />
      </div>
      <div className="bc-bar-legend">
        <span><span className="bc-dot" style={{ background: d.color }} />Investigatable</span>
        <span><span className="bc-dot impossible" />Blind</span>
      </div>

      {/* Node grid visualization */}
      <div className="bc-node-grid">
        {Array.from({ length: d.nodes }).map((_, i) => (
          <div
            key={i}
            className={`bc-node-pip ${i < d.budget ? 'can-investigate' : 'blind'}`}
            style={i < d.budget ? { background: d.color } : {}}
            title={i < d.budget ? 'Can investigate' : 'Blind — must reason from topology'}
          />
        ))}
      </div>
      <div className="bc-verdict" style={{ borderColor: d.color }}>
        {coveragePct < 50
          ? `Must plan — only ${coveragePct}% direct coverage`
          : `Start planning now — ${100 - coveragePct}% blind`}
      </div>
    </div>
  )
}

export default function BudgetConstraint() {
  const [ref, visible] = useInView(0.1)

  return (
    <section id="budget" className="bc-section section-divider" ref={ref}>
      <div className={`section-wrapper reveal ${visible ? 'visible' : ''}`}>
        <div className="section-label">// 04 — The Constraint</div>
        <div className="bc-header">
          <div>
            <h2 className="section-title">Budget: 3.<br/>Always 3.</h2>
            <p className="section-desc">
              As difficulty scales, node count grows — but the investigation budget stays
              locked at 3. Brute-force is impossible. The agent <em>must</em> reason
              from topology to survive.
            </p>
          </div>
          <div className="bc-big-number">
            <span className="bc-big-3">3</span>
            <span className="bc-big-label">budget<br/>forever</span>
          </div>
        </div>

        <div className="bc-cards-row">
          {DIFFICULTY.map((d, i) => (
            <DifficultyCard key={d.level} d={d} visible={visible} index={i} />
          ))}
        </div>

        <div className="bc-formula">
          <div className="bc-formula-item">
            <span className="bc-formula-label">EASY</span>
            <code>3 / 6 = 50%</code>
          </div>
          <div className="bc-formula-arrow">→</div>
          <div className="bc-formula-item">
            <span className="bc-formula-label">MEDIUM</span>
            <code>3 / 8 = 37%</code>
          </div>
          <div className="bc-formula-arrow">→</div>
          <div className="bc-formula-item">
            <span className="bc-formula-label">HARD</span>
            <code>3 / 10 = 30%</code>
          </div>
          <div className="bc-formula-arrow">→</div>
          <div className="bc-formula-item highlight">
            <span className="bc-formula-label">CONCLUSION</span>
            <code>Plan or fail</code>
          </div>
        </div>
      </div>
    </section>
  )
}
