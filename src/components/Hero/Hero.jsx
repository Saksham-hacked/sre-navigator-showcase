import { useEffect, useState } from 'react';
import './Hero.css';

const TICKER_ITEMS = [
  '🔴 CRITICAL: auth-service down',
  '🟠 HIGH: payment-gateway timeout',
  '🔴 CRITICAL: api-gateway unavailable',
  '🟡 MEDIUM: session-cache OOM',
  '🔴 CRITICAL: user-db pool exhausted',
  '🟠 HIGH: order-processor deadlock',
  '🔴 CRITICAL: billing-service unreachable',
  '🟡 MEDIUM: cdn-proxy degraded',
];

const STATS = [
  { value: '3',    label: 'Investigation budget',  color: 'var(--red)'    },
  { value: '10',   label: 'Max alerts per episode', color: 'var(--blue)'   },
  { value: 'GRPO', label: 'Training algorithm',     color: 'var(--yellow)' },
  { value: '0',    label: 'Cheap heuristics left',  color: 'var(--green)'  },
];

const LOG_LINES = [
  { t: 0,    text: '$ env.reset(difficulty="HARD")',          color: '#aaa'    },
  { t: 900,  text: '→ 10 alerts firing. Budget: 3.',          color: '#fff'    },
  { t: 1800, text: 'ACTION: INVESTIGATE alert_7',             color: '#FFD600' },
  { t: 2700, text: '→ upstream: [alert_2, alert_9]',          color: '#aaa'    },
  { t: 3600, text: 'ACTION: INVESTIGATE alert_2',             color: '#FFD600' },
  { t: 4500, text: '→ upstream: [] ← root candidate',         color: '#aaa'    },
  { t: 5400, text: 'ACTION: ESCALATE alert_2',                color: '#00E676' },
  { t: 6300, text: '✓ Correct. Reward: +1.2',                 color: '#00E676' },
];

export default function Hero() {
  const [phase, setPhase] = useState(0);
  const [logVisible, setLogVisible] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 200);
    const t2 = setTimeout(() => setPhase(2), 800);
    const t3 = setTimeout(() => setPhase(3), 1400);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  useEffect(() => {
    LOG_LINES.forEach((line, i) => {
      setTimeout(() => setLogVisible(n => Math.max(n, i + 1)), 1600 + line.t);
    });
  }, []);

  return (
    <section id="hero" className="hero-section">

      {/* Ticker */}
      <div className="hero-ticker">
        <div className="hero-ticker-inner">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((t, i) => (
            <span key={i} className="hero-ticker-item">{t}</span>
          ))}
        </div>
      </div>

      {/* Main body */}
      <div className="hero-body">

        {/* Left — title + description + stats */}
        <div className="hero-left">
          <span className={`section-label hero-fade ${phase >= 1 ? 'in' : ''}`}>
            01 — SRE Root Cause Navigator
          </span>

          <h1 className={`hero-title hero-fade ${phase >= 1 ? 'in' : ''}`}>
            Train an LLM<br />
            to find<br />
            <span className="hero-accent">the root.</span>
          </h1>

          <p className={`hero-desc hero-fade ${phase >= 2 ? 'in' : ''}`}>
            A reinforcement learning environment where a Qwen 3 agent learns to perform
            root cause analysis on distributed system incidents — by tracing upstream
            edges in an alert DAG, within a fixed budget of <strong>3 investigations</strong>.
            No guessing. No heuristics. Pure graph traversal.
          </p>

          <div className={`hero-pills hero-fade ${phase >= 3 ? 'in' : ''}`}>
            <span className="nb-tag black">OpenEnv</span>
            <span className="nb-tag" style={{background:'var(--blue)'}}>GRPO</span>
            <span className="nb-tag yellow" style={{color:'#000'}}>Qwen 3 0.6B</span>
            <span className="nb-tag" style={{background:'var(--orange)'}}>HF Spaces</span>
            <span className="nb-tag" style={{background:'var(--green)',color:'#000'}}>FastAPI</span>
          </div>

          <div className={`hero-cta hero-fade ${phase >= 3 ? 'in' : ''}`}>
            <a href="#dag" className="nb-btn black">See the DAG ↓</a>
            <a href="#training" className="nb-btn" style={{background:'var(--yellow)',color:'#000'}}>Training curve ↓</a>
          </div>
        </div>

        {/* Right — terminal + stat strip */}
        <div className="hero-right">

          {/* Terminal window */}
          <div className={`hero-terminal hero-fade ${phase >= 2 ? 'in' : ''}`}>
            <div className="hero-terminal-bar">
              <span className="hero-terminal-dot" style={{background:'#FF5F57'}} />
              <span className="hero-terminal-dot" style={{background:'#FEBC2E'}} />
              <span className="hero-terminal-dot" style={{background:'#28C840'}} />
              <span className="hero-terminal-title">sre-navigator · rollout</span>
            </div>
            <div className="hero-terminal-body">
              {LOG_LINES.slice(0, logVisible).map((line, i) => (
                <div
                  key={i}
                  className="hero-log-line"
                  style={{ color: line.color, animationDelay: `${i * 0.05}s` }}
                >
                  {line.text}
                </div>
              ))}
              {logVisible < LOG_LINES.length && (
                <span className="hero-cursor">▋</span>
              )}
            </div>
          </div>

          {/* Stat strip */}
          <div className={`hero-stats hero-fade ${phase >= 3 ? 'in' : ''}`}>
            {STATS.map(s => (
              <div key={s.label} className="hero-stat">
                <div className="hero-stat-value" style={{color: s.color}}>{s.value}</div>
                <div className="hero-stat-label">{s.label}</div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}
