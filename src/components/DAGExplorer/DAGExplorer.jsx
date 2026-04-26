import { useState, useRef, useEffect } from 'react';
import { useReveal } from '../../hooks/useReveal';
import './DAGExplorer.css';

// DAG: root=alert_3 (db-connection-pool), decoy=alert_5 (rate-limiter)
// Edges: parent -> children (downstream)
const NODES = [
  { id: 'alert_0', service: 'auth-service',       x: 380, y: 40,  color: '#FF3131' },
  { id: 'alert_1', service: 'api-gateway',         x: 200, y: 140, color: '#0047FF' },
  { id: 'alert_2', service: 'payment-gateway',     x: 560, y: 140, color: '#FF6B35' },
  { id: 'alert_3', service: 'db-connection-pool',  x: 380, y: 260, color: '#00C853' }, // ROOT
  { id: 'alert_4', service: 'session-cache',       x: 200, y: 380, color: '#FF3CAC' },
  { id: 'alert_5', service: 'rate-limiter',        x: 620, y: 380, color: '#FFD600' }, // DECOY
];
// upstream deps: alert -> its parents
const EDGES = [
  { from: 'alert_0', to: 'alert_1' }, // alert_0 upstream is alert_1? no...
  // Cascade: alert_3 (root) -> alert_1, alert_3 -> alert_4; alert_1 -> alert_0; alert_1 -> alert_2
  // Meaning: root is alert_3. Its children (that depend on it) are alert_1, alert_4.
  // alert_1's children: alert_0, alert_2
];
// Correct model: root alert_3. Alert_1 & alert_4 upstream_deps=[alert_3]. Alert_0 & alert_2 upstream_deps=[alert_1]
// So edges drawn from child -> parent (upstream direction):
const UPSTREAM = {
  'alert_0': ['alert_1'],
  'alert_1': ['alert_3'],
  'alert_2': ['alert_1'],
  'alert_4': ['alert_3'],
  'alert_3': [],           // ROOT — no upstream
  'alert_5': [],           // DECOY — no upstream, no downstream
};

export default function DAGExplorer() {
  const [ref, visible] = useReveal(0.1);
  const [investigated, setInvestigated] = useState([]);
  const [selected, setSelected] = useState(null);
  const [budget, setBudget] = useState(3);
  const [escalated, setEscalated] = useState(null);
  const [msg, setMsg] = useState('Click a node to investigate it. Budget: 3');

  function investigate(id) {
    if (budget <= 0 || investigated.includes(id)) return;
    const newInv = [...investigated, id];
    setInvestigated(newInv);
    setBudget(b => b - 1);
    setSelected(id);
    const ups = UPSTREAM[id];
    if (ups.length === 0 && id !== 'alert_5') {
      setMsg(`🎯 ${id} has NO upstream deps — possible root cause! Verify it has downstream before escalating.`);
    } else if (id === 'alert_5') {
      setMsg(`⚠️ ${id} has no upstream AND no downstream. It's a decoy — isolated node!`);
    } else {
      setMsg(`🔍 ${id} → upstream: [${ups.join(', ')}]. Follow the chain!`);
    }
  }

  function escalate(id) {
    if (!investigated.includes(id)) { setMsg('⚠️ Investigate this node first!'); return; }
    setEscalated(id);
    if (id === 'alert_3') setMsg('✅ Correct! alert_3 (db-connection-pool) is the root cause! Reward: +1.0');
    else setMsg(`❌ Wrong root cause. alert_3 was the real root. Reward: ${id === 'alert_5' ? '-0.1' : '+0.2'}`);
  }

  function reset() {
    setInvestigated([]); setSelected(null); setBudget(3);
    setEscalated(null); setMsg('Click a node to investigate it. Budget: 3');
  }

  // Compute which edges are visible (both nodes investigated, or parent investigated)
  const visibleEdges = Object.entries(UPSTREAM).flatMap(([child, parents]) =>
    parents.map(p => ({ child, parent: p }))
  ).filter(e => investigated.includes(e.child));

  const svgW = 800, svgH = 460;

  function nodePos(id) { return NODES.find(n => n.id === id); }

  return (
    <section id="dag" ref={ref} className={`dag-section reveal ${visible ? 'visible' : ''}`}>
      <div className="section-wrapper">
        <span className="section-label">02 — The Core Mechanic</span>
        <h2 className="section-title">The DAG<br /><span style={{color:'var(--blue)'}}>Problem</span></h2>
        <p className="section-desc">
          Alerts form a directed acyclic graph. Each node depends on upstream services.
          The cascade flows <em>downstream</em>. Your job: trace it <em>upstream</em> to the root.
        </p>

        <div className="dag-layout">
          {/* SVG Canvas */}
          <div className="dag-svg-wrap">
            <svg viewBox={`0 0 ${svgW} ${svgH}`} className="dag-svg" preserveAspectRatio="xMidYMid meet">
              <defs>
                <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="6" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="var(--black)" />
                </marker>
                <marker id="arrowhead-rev" markerWidth="8" markerHeight="6" refX="2" refY="3" orient="auto-start-reverse">
                  <polygon points="0 0, 8 3, 0 6" fill="var(--blue)" />
                </marker>
              </defs>

              {/* Ghost edges (all, dimmed) */}
              {Object.entries(UPSTREAM).flatMap(([child, parents]) =>
                parents.map(p => {
                  const c = nodePos(child), par = nodePos(p);
                  if (!c || !par) return null;
                  return (
                    <line key={`ghost-${child}-${p}`}
                      x1={c.x} y1={c.y} x2={par.x} y2={par.y}
                      stroke="#ccc" strokeWidth="2" strokeDasharray="6 4"
                    />
                  );
                })
              )}

              {/* Revealed edges */}
              {visibleEdges.map(({ child, parent }) => {
                const c = nodePos(child), p = nodePos(parent);
                if (!c || !p) return null;
                const dx = p.x - c.x, dy = p.y - c.y;
                const len = Math.sqrt(dx * dx + dy * dy);
                const r = 36;
                const x1 = c.x + (dx / len) * r, y1 = c.y + (dy / len) * r;
                const x2 = p.x - (dx / len) * r, y2 = p.y - (dy / len) * r;
                return (
                  <g key={`edge-${child}-${parent}`}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2}
                      stroke="var(--blue)" strokeWidth="2.5"
                      markerEnd="url(#arrowhead)"
                      className="dag-edge-revealed"
                    />
                  </g>
                );
              })}

              {/* Nodes */}
              {NODES.map(node => {
                const inv = investigated.includes(node.id);
                const isSel = selected === node.id;
                const isRoot = node.id === 'alert_3';
                const isDecoy = node.id === 'alert_5';
                const isEsc = escalated === node.id;
                return (
                  <g key={node.id} className="dag-node-group"
                    onClick={() => selected === node.id ? escalate(node.id) : investigate(node.id)}
                    style={{cursor: budget > 0 || inv ? 'pointer' : 'not-allowed'}}
                  >
                    <circle
                      cx={node.x} cy={node.y} r={36}
                      fill={inv ? node.color : '#fff'}
                      stroke={isEsc ? (isRoot ? 'var(--green)' : 'var(--red)') : 'var(--black)'}
                      strokeWidth={isSel ? 4 : 3}
                      className={`dag-node ${inv ? 'investigated' : ''} ${isSel ? 'selected' : ''}`}
                    />
                    {inv && (
                      <text x={node.x} y={node.y - 8} textAnchor="middle"
                        fill="#fff" fontFamily="var(--font-mono)" fontSize="9" fontWeight="700">
                        {node.id.replace('alert_', '#')}
                      </text>
                    )}
                    {!inv && (
                      <text x={node.x} y={node.y + 5} textAnchor="middle"
                        fill="var(--black)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">
                        ?
                      </text>
                    )}
                    {inv && (
                      <text x={node.x} y={node.y + 7} textAnchor="middle"
                        fill={inv ? '#fff' : '#333'} fontFamily="var(--font-body)" fontSize="9">
                        {node.service.split('-')[0]}
                      </text>
                    )}
                    <text x={node.x} y={node.y + 52} textAnchor="middle"
                      fill="var(--black)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">
                      {node.id}
                    </text>
                    {isEsc && (
                      <text x={node.x} y={node.y - 50} textAnchor="middle"
                        fill={isRoot ? 'var(--green)' : 'var(--red)'} fontSize="20">
                        {isRoot ? '✅' : '❌'}
                      </text>
                    )}
                    {isSel && inv && !escalated && (
                      <circle cx={node.x} cy={node.y} r={42} fill="none"
                        stroke={node.color} strokeWidth="2" strokeDasharray="4 3" opacity="0.6"
                        style={{animation:'spin 3s linear infinite'}}
                      />
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Side panel */}
          <div className="dag-panel">
            <div className="dag-budget-row">
              <span className="section-label" style={{marginBottom:0}}>Budget</span>
              <div className="dag-budget-pips">
                {[0,1,2].map(i => (
                  <div key={i} className={`dag-pip ${i < budget ? 'active' : ''}`} />
                ))}
              </div>
              <span style={{fontFamily:'var(--font-mono)',fontWeight:700,fontSize:'1.3rem'}}>{budget}/3</span>
            </div>

            <div className="dag-msg nb-card" style={{background: msg.startsWith('✅') ? 'var(--green)' : msg.startsWith('❌') ? 'var(--red)' : '#fff', color: (msg.startsWith('✅') || msg.startsWith('❌')) ? 'var(--white)' : 'var(--black)'}}>
              <p style={{fontFamily:'var(--font-mono)',fontSize:'0.82rem',lineHeight:1.6}}>{msg}</p>
            </div>

            <div className="dag-legend">
              <div className="dag-legend-row"><div className="dag-legend-dot" style={{background:'#fff',border:'3px solid var(--black)'}} /> Not investigated</div>
              <div className="dag-legend-row"><div className="dag-legend-dot" style={{background:'var(--red)'}} /> Investigated</div>
              <div className="dag-legend-row"><div style={{width:24,height:3,background:'var(--blue)'}} /> Upstream edge (revealed)</div>
              <div className="dag-legend-row"><div style={{width:24,height:3,background:'#ccc',borderTop:'2px dashed #ccc'}} /> Hidden edge</div>
            </div>

            <div style={{fontSize:'0.78rem',fontFamily:'var(--font-mono)',color:'#555',background:'#f8f8f4',border:'var(--border)',padding:'0.75rem',lineHeight:1.7}}>
              <strong>How to play:</strong><br />
              1. Click a node → investigate<br />
              2. Click same node again → escalate<br />
              3. Find root with 3 budget max<br />
              <em style={{color:'var(--red)'}}>Decoys exist! Zero upstream ≠ root</em>
            </div>

            {investigated.length > 0 && (
              <button className="nb-btn" style={{width:'100%',justifyContent:'center'}} onClick={reset}>↺ Reset</button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
