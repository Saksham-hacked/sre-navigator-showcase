import { useState } from 'react';
import { useReveal } from '../../hooks/useReveal';
import './ShortcutGraveyard.css';

const SHORTCUTS = [
  {
    name: 'Severity Score',
    emoji: '💀',
    subtitle: '"Highest severity = root cause"',
    color: 'var(--red)',
    why: 'Severity is pure noise. The environment generates it as a random integer — no correlation to root cause whatsoever.',
    code: 'severity_score = random.randint(10, 90)',
  },
  {
    name: 'Timestamp',
    emoji: '⏱️',
    subtitle: '"Earliest alert = root cause"',
    color: 'var(--orange)',
    why: 'Timestamps are fully randomized. The root cause can appear as the latest alert, not the first.',
    code: 'timestamp_offset = random.randint(0, 100)',
  },
  {
    name: 'Isolated Node',
    emoji: '🔍',
    subtitle: '"Zero upstream = root cause"',
    color: 'var(--blue)',
    why: '1–2 decoy nodes also have zero upstream deps — but zero downstream too. Zero in-degree alone is not enough.',
    code: '# EASY: 1 decoy   MEDIUM: 2 decoys\ndecoy_idxs = shuffled[1 : 1 + num_decoys]',
  },
  {
    name: 'Node Position',
    emoji: '📍',
    subtitle: '"alert_0 is always root"',
    color: 'var(--pink)',
    why: 'Alert list is shuffled before every response. The root can be any index — position is intentionally meaningless.',
    code: 'random.shuffle(alerts)\n# Root can be alert_0, alert_5, anything',
  },
  {
    name: 'Error Type',
    emoji: '⚠️',
    subtitle: '"Cluster errors = find root"',
    color: 'var(--green)',
    why: 'error_type is hidden as "" until you spend an INVESTIGATE. There is no free information — every clue costs budget.',
    code: 'error_type = ""\n# Revealed only after INVESTIGATE()\n# Costs 1 budget token to see',
  },
  {
    name: 'Reference Count',
    emoji: '🕸️',
    subtitle: '"Most-mentioned ID = root"',
    color: 'var(--yellow)',
    why: 'Edges are hidden until investigated. Before spending budget, all reference counts are zero. You can\'t count what you haven\'t revealed.',
    code: '# All edges hidden until investigate()\n# Before: all counts = 0\n# Must spend budget to count',
  },
];

export default function ShortcutGraveyard() {
  const [ref, visible] = useReveal(0.1);
  const [flipped, setFlipped] = useState({});

  function toggle(i) {
    setFlipped(f => ({ ...f, [i]: !f[i] }));
  }

  return (
    <section id="graveyard" className="graveyard" ref={ref}>
      <div className={`section-wrapper reveal ${visible ? 'visible' : ''}`}>

        <div className="graveyard__header">
          <div>
            <span className="section-label">03 — Heuristic Elimination</span>
            <h2 className="section-title">
              The Shortcut<br />
              <span style={{ color: 'var(--red)' }}>Graveyard</span>
            </h2>
            <p className="section-desc">
              Every cheap trick the agent might exploit was methodically buried.
              Flip each card to see exactly how it was killed.
            </p>
          </div>
          <div className="graveyard__tombstone-big">🪦</div>
        </div>

        <div className="graveyard__grid">
          {SHORTCUTS.map((s, i) => (
            <div
              key={s.name}
              className={`grave-card ${flipped[i] ? 'flipped' : ''}`}
              style={{ '--accent': s.color, '--delay': `${i * 0.07}s` }}
              onClick={() => toggle(i)}
            >
              <div className="grave-card__inner">

                {/* FRONT */}
                <div className="grave-card__front">
                  <div className="grave-card__strike" />
                  <span className="grave-card__skull">✝</span>
                  <span className="grave-card__icon">{s.emoji}</span>
                  <div className="grave-card__title">{s.name}</div>
                  <div className="grave-card__rip">R.I.P.</div>
                  <div style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.65rem',
                    color: 'rgba(255,255,255,0.55)',
                    textAlign: 'center',
                    lineHeight: 1.4,
                    marginTop: '0.2rem',
                    fontStyle: 'italic',
                    padding: '0 0.5rem',
                  }}>
                    {s.subtitle}
                  </div>
                  <div className="grave-card__hint">flip to see why →</div>
                </div>

                {/* BACK */}
                <div className="grave-card__back">
                  <div className="grave-card__back-label">❌ Eliminated — {s.name}</div>
                  <p className="grave-card__reason">{s.why}</p>
                  <div className="grave-card__code-block">
                    <span className="grave-card__code-label">from environment.py</span>
                    <code className="grave-card__code">{s.code}</code>
                  </div>
                  <button
                    className="grave-card__flip-back"
                    onClick={e => { e.stopPropagation(); toggle(i); }}
                  >
                    ← flip back
                  </button>
                </div>

              </div>
            </div>
          ))}
        </div>

        <div className="graveyard__footer">
          <span className="nb-tag yellow">Result</span>
          <span className="nb-tag red">Severity ✝</span>
          <span className="nb-tag" style={{ background: 'var(--orange)' }}>Timestamp ✝</span>
          <span className="nb-tag blue">Isolation ✝</span>
          <span className="nb-tag" style={{ background: 'var(--pink)' }}>Position ✝</span>
          <span className="nb-tag green" style={{ color: '#000' }}>Error Type ✝</span>
          <span className="nb-tag yellow" style={{ color: '#000' }}>Ref Count ✝</span>
          <span className="nb-tag black">Only topology remains.</span>
        </div>

      </div>
    </section>
  );
}
