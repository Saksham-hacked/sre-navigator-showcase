import { useState, useEffect } from 'react'
import { useInView } from '../../hooks/useInView'
import './TechStack.css'

const STACK = [
  {
    id: 'openenv',
    name: 'OpenEnv',
    emoji: '🌐',
    role: 'Env Framework',
    color: '#FFD600',
    desc: 'WebSocket-based RL environment protocol. One instance per session. Stateless per reset.',
    detail: 'Provides /reset, /step, /state, /health endpoints. SUPPORTS_CONCURRENT_SESSIONS=True for parallel GRPO rollouts.',
  },
  {
    id: 'fastapi',
    name: 'FastAPI',
    emoji: '⚡',
    role: 'REST + WS Server',
    color: '#00E676',
    desc: 'Async Python server on port 7860. Exposes all OpenEnv endpoints with zero custom routes.',
    detail: 'uvicorn server.app:app — PYTHONPATH=/app ensures correct module resolution inside Docker.',
  },
  {
    id: 'hf',
    name: 'HF Spaces',
    emoji: '🤗',
    role: 'Deployment',
    color: '#FF6B35',
    desc: 'Docker container, public URL. Agent calls this from training machine during GRPO rollouts.',
    detail: 'git push hf main triggers rebuild. Free tier sleeps — keepalive thread pings /health every 90s.',
  },
  {
    id: 'trl',
    name: 'TRL / GRPO',
    emoji: '🧠',
    role: 'RL Training',
    color: '#0047FF',
    desc: 'GRPOTrainer with environment_factory pattern. Tool-calling rollouts — investigate() and escalate().',
    detail: 'Group Relative Policy Optimization. No value function needed. Reward normalized across group of N completions.',
  },
  {
    id: 'qwen',
    name: 'Qwen 3 0.6B',
    emoji: '🔮',
    role: 'Base LLM',
    color: '#FF3CAC',
    desc: 'SFT fine-tuned first (LoRA, 3 epochs), then GRPO-trained for DAG topology traversal.',
    detail: 'SFT on sre-navigator-sft-data → merged LoRA → GRPO training → sre-navigator-grpo.',
  },
]

const CONNECTIONS = [
  { from: 'openenv', to: 'fastapi', label: 'wraps' },
  { from: 'fastapi', to: 'hf',     label: 'deployed on' },
  { from: 'hf',     to: 'trl',     label: 'env URL for' },
  { from: 'trl',    to: 'qwen',    label: 'trains' },
]

export default function TechStack() {
  const [ref, visible] = useInView(0.1)
  const [active, setActive] = useState(null)
  const [animIn, setAnimIn] = useState([])

  useEffect(() => {
    if (!visible) return
    STACK.forEach((s, i) => {
      setTimeout(() => setAnimIn(a => [...a, s.id]), 150 + i * 120)
    })
  }, [visible])

  const activeItem = STACK.find(s => s.id === active)

  return (
    <section id="stack" ref={ref}>
      <div className={`section-wrapper reveal ${visible ? 'visible' : ''}`}>
        <div className="section-label">// 08 — The Stack</div>
        <h2 className="section-title">Built<br /><span style={{ color: 'var(--blue)' }}>With</span></h2>
        <p className="section-desc">
          Five technologies, each chosen for a specific reason. Click any card to see the engineering rationale.
        </p>

        {/* Stack pipeline */}
        <div className="ts-pipeline">
          {STACK.map((s, i) => (
            <div key={s.id} className="ts-pipeline-step">
              <div
                className={`ts-card ${animIn.includes(s.id) ? 'in' : ''} ${active === s.id ? 'selected' : ''}`}
                style={{ '--ts-color': s.color }}
                onClick={() => setActive(active === s.id ? null : s.id)}
              >
                <div className="ts-card-emoji">{s.emoji}</div>
                <div className="ts-card-name">{s.name}</div>
                <div className="ts-card-role">{s.role}</div>
                <div className="ts-card-desc">{s.desc}</div>
              </div>
              {i < STACK.length - 1 && (
                <div className={`ts-connector ${animIn.includes(STACK[i + 1].id) ? 'in' : ''}`}>
                  <div className="ts-connector-line" />
                  <div className="ts-connector-label">{CONNECTIONS[i]?.label}</div>
                  <div className="ts-connector-arrow">→</div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Detail panel */}
        {activeItem && (
          <div className="ts-detail nb-card" style={{ borderColor: activeItem.color, animation: 'pop 0.2s ease' }}>
            <div className="ts-detail-header">
              <span style={{ fontSize: '1.5rem' }}>{activeItem.emoji}</span>
              <span className="nb-tag" style={{ background: activeItem.color, color: '#000' }}>{activeItem.name}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: '#666' }}>{activeItem.role}</span>
            </div>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', lineHeight: 1.7, marginTop: '0.5rem', color: '#222' }}>
              {activeItem.detail}
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="ts-footer">
          <div className="ts-footer-card nb-card">
            <div className="section-label" style={{ marginBottom: '0.5rem' }}>Live environment</div>
            <a
              href="https://saksham-kaushish-sre-navigator.hf.space"
              target="_blank"
              rel="noopener noreferrer"
              className="ts-link"
            >
              saksham-kaushish-sre-navigator.hf.space ↗
            </a>
          </div>
          <div className="ts-footer-card nb-card">
            <div className="section-label" style={{ marginBottom: '0.5rem' }}>Model</div>
            <a
              href="https://huggingface.co/Saksham-kaushish/sre-navigator-sft"
              target="_blank"
              rel="noopener noreferrer"
              className="ts-link"
            >
              Saksham-kaushish/sre-navigator-sft ↗
            </a>
          </div>
          <div className="ts-footer-card nb-card" style={{ background: '#0F0F0F', color: '#eee' }}>
            <div className="section-label" style={{ color: '#888', marginBottom: '0.5rem' }}>Deploy</div>
            <code style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: '#a8ff78', lineHeight: 1.8, display: 'block' }}>
              git push hf main<br />
              python train.py --steps 400
            </code>
          </div>
        </div>

        {/* Sign-off */}
        <div className="ts-signoff">
          <div className="ts-signoff-inner">
            <span className="ts-signoff-title">SRE Navigator</span>
            <span className="ts-signoff-sub">GRPO-trained root cause analysis · OpenEnv · Qwen 3 · TRL</span>
          </div>
          <div className="ts-signoff-badge nb-tag yellow">Judges, I hope you're impressed 😤</div>
        </div>
      </div>
    </section>
  )
}
