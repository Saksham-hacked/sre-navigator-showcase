import { useState } from 'react'
import { useInView } from '../../hooks/useInView'
import './RewardArchitecture.css'

const BASE_OUTCOMES = [
  {
    id: 'correct',
    label: 'Correct escalation',
    reward: '+1.0',
    color: '#00E676',
    icon: '✅',
    condition: 'alert_id == root_cause_id',
    detail: 'Agent found and escalated the true root cause.',
  },
  {
    id: 'partial',
    label: 'Partial credit',
    reward: '+0.2',
    color: '#FFD600',
    icon: '🟡',
    condition: 'root was investigated, wrong target escalated',
    detail: 'Agent touched the root but escalated the wrong node.',
  },
  {
    id: 'zero',
    label: 'Wasted investigation',
    reward: '0.0',
    color: '#888',
    icon: '⬜',
    condition: 'escalated a node that was investigated',
    detail: 'Agent wasted budget investigating the node it escalated.',
  },
  {
    id: 'negative',
    label: 'Blind guess',
    reward: '−0.1',
    color: '#FF3131',
    icon: '❌',
    condition: 'neither root nor target was investigated',
    detail: 'Pure gambling — no topology traversal at all.',
  },
]

const BONUSES = [
  { inv: '≤ 1', bonus: '+0.2', label: 'Fast & confident', color: '#00E676' },
  { inv: '2',   bonus: '0.0',  label: 'Standard',         color: '#FFD600' },
  { inv: '3',   bonus: '−0.1', label: 'Budget exhausted', color: '#FF3131' },
]

// Animated "walk" through the decision tree
const DEMO_PATHS = [
  { label: 'Perfect run', steps: ['correct'], bonus: '+0.2', total: '+1.2', color: '#00E676' },
  { label: 'Partial run', steps: ['partial'], bonus: '0.0',  total: '+0.2', color: '#FFD600' },
  { label: 'Blind guess', steps: ['negative'], bonus: '0.0', total: '−0.1', color: '#FF3131' },
]

export default function RewardArchitecture() {
  const [ref, visible] = useInView(0.1)
  const [active, setActive] = useState(null)
  const [demoPath, setDemoPath] = useState(null)

  return (
    <section id="rewards" ref={ref}>
      <div className={`section-wrapper reveal ${visible ? 'visible' : ''}`}>
        <div className="section-label">// 06 — Incentive Design</div>
        <h2 className="section-title">The Reward<br /><span style={{ color: 'var(--green)' }}>Architecture</span></h2>
        <p className="section-desc">
          Four base outcomes + an efficiency bonus layer. Correct escalations reward speed;
          budget exhaustion is penalized. The reward structure makes lazy guessing unprofitable.
        </p>

        <div className="ra-layout">
          {/* Base outcomes */}
          <div className="ra-outcomes">
            <div className="section-label" style={{ marginBottom: '0.75rem' }}>Base outcome (from env)</div>
            {BASE_OUTCOMES.map(o => (
              <div
                key={o.id}
                className={`ra-outcome-row ${active === o.id ? 'active' : ''}`}
                style={{ '--o-color': o.color }}
                onMouseEnter={() => setActive(o.id)}
                onMouseLeave={() => setActive(null)}
              >
                <span className="ra-outcome-icon">{o.icon}</span>
                <div className="ra-outcome-body">
                  <div className="ra-outcome-label">{o.label}</div>
                  <div className="ra-outcome-condition">{o.condition}</div>
                  {active === o.id && (
                    <div className="ra-outcome-detail">{o.detail}</div>
                  )}
                </div>
                <div className="ra-outcome-reward" style={{ color: o.color }}>
                  {o.reward}
                </div>
              </div>
            ))}
          </div>

          {/* Right column */}
          <div className="ra-right">
            {/* Efficiency bonus */}
            <div className="ra-bonus-wrap">
              <div className="section-label" style={{ marginBottom: '0.75rem' }}>
                Efficiency bonus (on correct only)
              </div>
              <div className="ra-bonus-grid">
                {BONUSES.map(b => (
                  <div key={b.inv} className="ra-bonus-card" style={{ borderColor: b.color }}>
                    <div className="ra-bonus-invs">
                      <span className="ra-bonus-num">{b.inv}</span>
                      <span className="ra-bonus-unit">investigations</span>
                    </div>
                    <div className="ra-bonus-value" style={{ color: b.color }}>{b.bonus}</div>
                    <div className="ra-bonus-label">{b.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Path demo */}
            <div className="ra-demo-wrap">
              <div className="section-label" style={{ marginBottom: '0.75rem' }}>Animate a path</div>
              <div className="ra-demo-btns">
                {DEMO_PATHS.map(p => (
                  <button
                    key={p.label}
                    className="nb-btn"
                    style={{ background: p.color, color: p.label === 'Perfect run' || p.label === 'Partial run' ? '#000' : '#fff', fontSize: '0.7rem' }}
                    onClick={() => setDemoPath(demoPath?.label === p.label ? null : p)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              {demoPath && (
                <div className="ra-demo-result" style={{ borderColor: demoPath.color }}>
                  <div className="ra-demo-row">
                    <span>Base reward</span>
                    <strong style={{ color: demoPath.color }}>
                      {BASE_OUTCOMES.find(o => o.id === demoPath.steps[0])?.reward}
                    </strong>
                  </div>
                  <div className="ra-demo-row">
                    <span>Efficiency bonus</span>
                    <strong>{demoPath.bonus}</strong>
                  </div>
                  <div className="ra-demo-divider" />
                  <div className="ra-demo-row total">
                    <span>Total</span>
                    <strong style={{ color: demoPath.color, fontSize: '1.5rem' }}>{demoPath.total}</strong>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Penalty note */}
        <div className="ra-penalty nb-card" style={{ background: '#0F0F0F', color: '#eee', marginTop: '1.5rem' }}>
          <div className="section-label" style={{ color: '#888', marginBottom: '0.4rem' }}>reward_func.py · additional penalty</div>
          <pre style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', lineHeight: 1.75, whiteSpace: 'pre-wrap' }}>
{`# Budget exhausted with NO escalation at all → worst outcome
if base == 0.0 and env.done:
    bonus = -0.3  # pure failure penalty
# This makes "investigate 3 times and give up" worse than a blind guess`}
          </pre>
        </div>
      </div>
    </section>
  )
}
