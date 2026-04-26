/* ============================================================
   CONSTANTS — all static data for the showcase
   ============================================================ */

/* ---- NAV SECTIONS ---- */
export const NAV_SECTIONS = [
  { id: 'hero',       label: 'Intro' },
  { id: 'dag',        label: 'The DAG' },
  { id: 'graveyard',  label: 'Shortcuts' },
  { id: 'decoy',      label: 'Decoys' },
  { id: 'budget',     label: 'Budget' },
  { id: 'curriculum', label: 'Curriculum' },
  { id: 'reward',     label: 'Rewards' },
  { id: 'training',   label: 'Training' },
  { id: 'stack',      label: 'Stack' },
]

/* ---- DAG DEMO DATA ---- */
// Layout for a 600 × 430 SVG viewBox
export const DEMO_DAG = {
  nodes: [
    { id: 'alert_2', service: 'user-db',          sev: 34, ts: 15, x: 300, y: 70,  role: 'root'  },
    { id: 'alert_0', service: 'auth-service',      sev: 67, ts: 23, x: 155, y: 215, role: 'mid'   },
    { id: 'alert_4', service: 'payment-gateway',   sev: 12, ts: 44, x: 445, y: 215, role: 'mid'   },
    { id: 'alert_1', service: 'session-cache',     sev: 45, ts: 71, x: 75,  y: 365, role: 'leaf'  },
    { id: 'alert_5', service: 'order-processor',   sev: 55, ts:  8, x: 260, y: 365, role: 'leaf'  },
    { id: 'alert_3', service: 'cdn-proxy',         sev: 88, ts: 92, x: 530, y: 365, role: 'decoy' },
  ],
  // upstream_deps: parent nodes each node points to
  upstream: {
    alert_2: [],
    alert_0: ['alert_2'],
    alert_4: ['alert_2'],
    alert_1: ['alert_0'],
    alert_5: ['alert_0'],
    alert_3: [],          // decoy — no upstream, no downstream
  },
  root:  'alert_2',
  decoy: 'alert_3',
}

/* ---- SHORTCUT GRAVEYARD ---- */
export const SHORTCUTS = [
  {
    id: 'ts',
    title: 'Lowest Timestamp = Root',
    icon: '🕐',
    reason: 'Timestamps assigned via Math.random() × 100 — pure noise.',
    code: 'timestamp_offset = random.randint(0, 100)',
    color: '#FF3131',
  },
  {
    id: 'sev',
    title: 'Highest Severity = Root',
    icon: '🔴',
    reason: 'Severity scores are random integers. Signal: zero.',
    code: 'severity_score = random.randint(10, 90)',
    color: '#FF6B35',
  },
  {
    id: 'indegree',
    title: 'Lone Zero-In-Degree = Root',
    icon: '🎯',
    reason: '1–2 decoy nodes also have zero in-degree. False positives guaranteed.',
    code: 'decoy_idxs = shuffled[1 : 1 + num_decoys]',
    color: '#0047FF',
  },
  {
    id: 'refs',
    title: 'Most-Referenced Node = Root',
    icon: '🔗',
    reason: 'Decoys appear in zero edge lists. Reference count is useless.',
    code: '# Decoys have no edges — in OR out',
    color: '#9C27B0',
  },
  {
    id: 'error',
    title: 'Error Type Clustering',
    icon: '🐛',
    reason: 'error_type hidden as "" until INVESTIGATE is spent. No free lunch.',
    code: 'error_type = ""  # revealed only after INVESTIGATE',
    color: '#FF3CAC',
  },
  {
    id: 'position',
    title: 'Position / Index Bias',
    icon: '📍',
    reason: 'Alert list is shuffled before every response. Order is random.',
    code: 'random.shuffle(alert_list)',
    color: '#00C896',
  },
]

/* ---- DIFFICULTY CONFIG ---- */
export const DIFFICULTY = [
  { level: 'EASY',   nodes: 6,  depth: 2, budget: 3, decoys: 1, color: '#00E676', coverage: Math.round((3/6)*100) },
  { level: 'MEDIUM', nodes: 8,  depth: 3, budget: 3, decoys: 2, color: '#FFD600', coverage: Math.round((3/8)*100) },
  { level: 'HARD',   nodes: 10, depth: 4, budget: 3, decoys: 2, color: '#FF3131', coverage: Math.round((3/10)*100) },
]

/* ---- REWARD STRUCTURE ---- */
export const REWARD_OUTCOMES = [
  { id: 'correct',   label: 'Correct escalation',         reward: '+1.0', color: '#00E676', icon: '✅', condition: 'alert_id == root_cause_id' },
  { id: 'partial',   label: 'Investigated root, wrong pick', reward: '+0.2', color: '#FFD600', icon: '🟡', condition: 'root was investigated' },
  { id: 'zero',      label: 'Wrong + investigated target', reward: '0.0',  color: '#888',    icon: '⬜', condition: 'escalated a useless node' },
  { id: 'negative',  label: 'Blind guess',                reward: '−0.1', color: '#FF3131', icon: '❌', condition: 'neither node investigated' },
]

export const BONUS_OUTCOMES = [
  { invs: '≤ 1',  bonus: '+0.2', label: 'Fast & confident', color: '#00E676' },
  { invs: '2',    bonus: '0.0',  label: 'Standard',          color: '#FFD600' },
  { invs: '3',    bonus: '−0.1', label: 'Budget exhausted',  color: '#FF3131' },
]

/* ---- TRAINING CURVE (fake data) ---- */
function nrand() { return (Math.random() + Math.random() + Math.random() - 1.5) * 0.06 }

export const TRAINING_PHASES = [
  { id: 'garbage',   label: 'Garbage Actions',   steps: [0,   60],  yRange: [-0.05, 0.12], color: '#FF3131' },
  { id: 'format',    label: 'Format Learning',    steps: [60,  160], yRange: [0.1,  0.30],  color: '#FF6B35' },
  { id: 'strategy',  label: 'Strategy Learning',  steps: [160, 310], yRange: [0.25, 0.50],  color: '#FFD600' },
  { id: 'tracing',   label: 'Edge Tracing',       steps: [310, 500], yRange: [0.45, 0.78],  color: '#00E676' },
]

export const TRAINING_DATA = (() => {
  const pts = []
  TRAINING_PHASES.forEach(({ steps: [s, e], yRange: [y0, y1] }) => {
    const len = e - s
    for (let i = 0; i < len; i++) {
      const t = i / len
      pts.push({ step: s + i, reward: Math.min(1, Math.max(-0.2, y0 + (y1 - y0) * t + nrand())) })
    }
  })
  return pts
})()

/* ---- TECH STACK ---- */
export const TECH_STACK = [
  { id: 'openenv',  name: 'OpenEnv',       role: 'Env framework',    emoji: '🌐', color: '#FFD600', desc: 'WebSocket-based RL environment protocol with session isolation' },
  { id: 'fastapi',  name: 'FastAPI',       role: 'REST + WS server', emoji: '⚡', color: '#00E676', desc: 'Async Python server exposing /reset, /step, /state, /health' },
  { id: 'hf',       name: 'HF Spaces',     role: 'Deployment',       emoji: '🤗', color: '#FF6B35', desc: 'Docker container on port 7860, public URL for remote training' },
  { id: 'trl',      name: 'TRL / GRPO',    role: 'RL training',      emoji: '🧠', color: '#0047FF', desc: 'GRPOTrainer with environment_factory — tool-calling rollouts' },
  { id: 'qwen',     name: 'Qwen 3 0.6B',   role: 'Base LLM',         emoji: '🔮', color: '#FF3CAC', desc: 'Fine-tuned via SFT then GRPO-trained for DAG traversal' },
]
