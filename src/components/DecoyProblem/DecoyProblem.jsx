import { useState } from 'react'
import { useInView } from '../../hooks/useInView'
import './DecoyProblem.css'

const DOWNSTREAM_OF_ROOT = ['alert_0', 'alert_4']  // nodes that reference the root

export default function DecoyProblem() {
  const [ref, visible] = useInView(0.15)
  const [revealed, setRevealed] = useState(false)
  const [step, setStep] = useState(0)  // 0=initial, 1=investigated, 2=revealed-downstream

  const advance = () => {
    if (step < 2) setStep(s => s + 1)
    else { setStep(0); setRevealed(false) }
  }

  const stepLabels = ['Initial state', 'After investigating both', 'Downstream revealed']

  return (
    <section id="decoy" className="section-divider" ref={ref}>
      <div className={`section-wrapper reveal ${visible ? 'visible' : ''}`}>
        <div className="section-label">// 03 — The Decoy Trap</div>
        <h2 className="section-title">Both Look<br/>Identical. <span style={{ color: 'var(--red)' }}>At First.</span></h2>
        <p className="section-desc">
          Both the <strong>real root cause</strong> and <strong>decoy nodes</strong> show zero
          upstream deps after investigation. The difference? Only the true root has downstream
          nodes depending on it. Decoys are completely isolated.
        </p>

        <div className="decoy-stepper">
          <div className="decoy-step-labels">
            {stepLabels.map((l, i) => (
              <div key={i} className={`decoy-step-label ${step === i ? 'active' : ''} ${step > i ? 'done' : ''}`}>
                <span className="decoy-step-num">{i + 1}</span>
                <span>{l}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="decoy-layout">
          {/* Decoy node card */}
          <NodeCard
            id="alert_3"
            service="cdn-proxy"
            severity={88}
            isDecoy
            step={step}
            downstream={[]}
          />

          {/* VS divider */}
          <div className="decoy-vs">
            <span>VS</span>
          </div>

          {/* Real root card */}
          <NodeCard
            id="alert_2"
            service="user-db"
            severity={34}
            isDecoy={false}
            step={step}
            downstream={DOWNSTREAM_OF_ROOT}
          />
        </div>

        <div className="decoy-key-insight">
          <span className="nb-tag yellow">⚠ KEY INSIGHT</span>
          <p>
            Zero in-degree alone ≠ root cause. A real root has <strong>zero upstream deps</strong>{' '}
            <em>AND</em> appears in <strong>other alerts' upstream lists</strong>.
            A decoy has zero deps in both directions — it's a ghost alert.
          </p>
        </div>

        <button className="nb-btn black" onClick={advance} style={{ marginTop: '1.5rem' }}>
          {step < 2 ? `Step ${step + 1} → ${stepLabels[step + 1]}` : '↺ Restart'}
        </button>
      </div>
    </section>
  )
}

function NodeCard({ id, service, severity, isDecoy, step, downstream }) {
  const investigated = step >= 1
  const downstreamVisible = step >= 2 && !isDecoy

  return (
    <div className={`decoy-node-card ${isDecoy ? 'is-decoy' : 'is-root'} ${investigated ? 'investigated' : ''}`}>
      <div className="decoy-node-header">
        <span className="nb-tag" style={isDecoy ? { background: '#888' } : { background: 'var(--green)', color: 'var(--black)' }}>
          {isDecoy ? 'DECOY' : 'ROOT CAUSE'}
        </span>
        {investigated && <span className="nb-tag yellow">Investigated</span>}
      </div>

      <div className="decoy-node-id">{id}</div>
      <div className="decoy-node-svc">{service}</div>

      <div className="decoy-node-fields">
        <div className="decoy-field">
          <span className="decoy-field-key">severity</span>
          <span className="decoy-field-val">{severity}</span>
          <span className="decoy-field-note">(random noise)</span>
        </div>
        <div className="decoy-field">
          <span className="decoy-field-key">upstream_deps</span>
          <span className="decoy-field-val">
            {investigated ? '[ ]' : '???'}
          </span>
          {investigated && <span className="decoy-field-note">no parents ✓</span>}
        </div>
        <div className={`decoy-field ${downstreamVisible ? 'highlight' : ''}`}>
          <span className="decoy-field-key">depended on by</span>
          <span className="decoy-field-val">
            {step < 2
              ? '?'
              : isDecoy
                ? 'nobody'
                : downstream.join(', ')
            }
          </span>
          {step >= 2 && (
            <span className="decoy-field-note" style={{ color: isDecoy ? 'var(--red)' : 'var(--green)' }}>
              {isDecoy ? '← DECOY confirmed' : '← ROOT confirmed ✓'}
            </span>
          )}
        </div>
      </div>

      {/* Visual downstream arrows */}
      {downstreamVisible && (
        <div className="decoy-downstream">
          <div className="decoy-downstream-label">Downstream cascade ↓</div>
          <div className="decoy-downstream-nodes">
            {downstream.map(d => (
              <div key={d} className="decoy-downstream-node">
                <div className="decoy-arrow-down">↓</div>
                <span>{d}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {step >= 2 && isDecoy && (
        <div className="decoy-isolated-label">
          <span>ISOLATED — no connections</span>
        </div>
      )}
    </div>
  )
}
