// auth-bundle.jsx — visual + forms + app (combined to avoid multi-fetch races)
const { useState, useEffect, useRef, useMemo } = React;

/* ============================ VISUAL ============================ */
// auth-visual.jsx — immersive DevOps command-center backdrop
// AI reasoning core · infra nodes feeding logs · knowledge graph · validation path

/* ---- small geometric infra glyphs (simple shapes only) ---- */
function InfraGlyph({ kind }) {
  const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinejoin: 'round', strokeLinecap: 'round' };
  switch (kind) {
    case 'docker': // stacked containers
      return (<g {...s}>
        <rect x="-9" y="-2" width="6" height="6" rx="1" /><rect x="-2" y="-2" width="6" height="6" rx="1" />
        <rect x="5" y="-2" width="6" height="6" rx="1" /><rect x="-2" y="-9" width="6" height="6" rx="1" />
        <path d="M-11 5 q11 6 22 0" />
      </g>);
    case 'k8s': // hexagon w/ spokes
      return (<g {...s}>
        <path d="M0 -10 L9 -5 L9 5 L0 10 L-9 5 L-9 -5 Z" />
        <circle cx="0" cy="0" r="2.4" /><path d="M0 -3 v-4 M2.6 1.5 l3.6 2 M-2.6 1.5 l-3.6 2" />
      </g>);
    case 'cicd': // pipeline arrows loop
      return (<g {...s}>
        <path d="M-8 -4 a8 8 0 1 1 -1 9" /><path d="M-9 1 l0 5 l5 -1" />
        <circle cx="6" cy="-6" r="1.4" fill="currentColor" stroke="none" />
      </g>);
    case 'cloud': // node cluster
      return (<g {...s}>
        <circle cx="0" cy="-4" r="3" /><circle cx="-6" cy="4" r="3" /><circle cx="6" cy="4" r="3" />
        <path d="M-1.5 -2 l-3 4 M1.5 -2 l3 4 M-3 5 h6" />
      </g>);
    case 'terraform': // stacked parallelograms
      return (<g {...s}>
        <path d="M-2 -9 L7 -4 L7 5 L-2 0 Z" /><path d="M-9 -5 L0 0 L0 9 L-9 4 Z" />
      </g>);
    case 'chromadb': // vector database cylinder
      return (<g {...s}>
        <ellipse cx="0" cy="-6.5" rx="8" ry="3" />
        <path d="M-8 -6.5 V6 a8 3 0 0 0 16 0 V-6.5" />
        <path d="M-8 -0.2 a8 3 0 0 0 16 0" />
      </g>);
    default: return null;
  }
}

function FloatingParticles({ count = 64 }) {
  const particles = useMemo(() => {
    let seed = 90321;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const colors = ['var(--accent)', 'var(--accent-2)', 'var(--green)'];

    return Array.from({ length: count }, (_, i) => {
      const size = 2 + rnd() * 4.5;
      return {
        id: i,
        x: rnd() * 100,
        y: rnd() * 100,
        size,
        dx: (rnd() - 0.5) * 70,
        dy: (rnd() - 0.5) * 60,
        duration: 9 + rnd() * 18,
        delay: -rnd() * 18,
        blur: rnd() > 0.68 ? 8 : 0,
        color: colors[i % colors.length],
        opacity: 0.14 + rnd() * 0.34,
      };
    });
  }, [count]);

  return (
    <div className="floating-particles" aria-hidden="true">
      {particles.map((p) => (
        <span
          key={p.id}
          className="particle"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            color: p.color,
            opacity: p.opacity,
            '--dx': `${p.dx}px`,
            '--dy': `${p.dy}px`,
            '--dur': `${p.duration}s`,
            '--delay': `${p.delay}s`,
            '--blur': `${p.blur}px`,
          }}
        />
      ))}
    </div>
  );
}

function AuthVisual({ density = 'normal', logs = true, graph = true, paused = false }) {
  // ---- procedural knowledge graph (seeded, stable) ----
  const net = useMemo(() => {
    let seed = 20260609;
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const N = density === 'dense' ? 44 : density === 'sparse' ? 20 : 32;
    const pts = Array.from({ length: N }, () => ({ x: rnd() * 900, y: 120 + rnd() * 760, r: 0.8 + rnd() * 1.7 }));
    const edges = [];
    for (let i = 0; i < pts.length; i++) {
      const near = pts.map((p, j) => ({ j, d: Math.hypot(p.x - pts[i].x, p.y - pts[i].y) }))
        .filter(o => o.j !== i).sort((a, b) => a.d - b.d).slice(0, 2);
      near.forEach(o => { if (o.d < 220 && i < o.j) edges.push([i, o.j]); });
    }
    return { pts, edges };
  }, [density]);

  // infra constellation on the left, meshed + feeding the core
  const CORE = { x: 556, y: 430 };
  const nodes = [
    { kind: 'chromadb',  label: 'ChromaDB',   x: 348, y: 208 },
    { kind: 'docker',    label: 'Docker',     x: 156, y: 322 },
    { kind: 'k8s',       label: 'Kubernetes', x: 120, y: 504 },
    { kind: 'terraform', label: 'Terraform',  x: 200, y: 678 },
    { kind: 'cicd',      label: 'CI/CD',      x: 392, y: 742 },
  ];
  const mesh = [[0, 1], [1, 2], [2, 3], [3, 4], [1, 3], [0, 4]];

  const ap = paused ? 'paused' : 'running';

  return (
    <div className="visual">
      <FloatingParticles />
      <div className="visual-grain" />
      <svg className="ambient-web" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <g className="wire wire-a">
          <path d="M2 8 L10 3 L18 10 L14 22 L5 20 Z" />
          <path d="M10 3 L14 22 M2 8 L18 10" />
          <circle cx="10" cy="3" r="0.24" />
          <circle cx="14" cy="22" r="0.24" />
        </g>
        <g className="wire wire-b">
          <path d="M83 79 L96 72 L104 84 L98 100 L84 96 Z" />
          <path d="M96 72 L98 100 M83 79 L104 84" />
          <circle cx="96" cy="72" r="0.28" />
          <circle cx="98" cy="100" r="0.28" />
        </g>
        <g className="wire wire-c">
          <path d="M73 8 L88 2 L101 12 L95 28 L78 25 Z" />
          <path d="M78 25 L89 40 L104 33 M88 2 L95 28" />
          <circle cx="88" cy="2" r="0.3" />
          <circle cx="95" cy="28" r="0.3" />
        </g>
        <g className="wire wire-d">
          <path d="M77 53 L93 46 L103 58 L98 74 L82 72 Z" />
          <path d="M77 53 L98 74 M93 46 L82 72" />
          <circle cx="93" cy="46" r="0.3" />
          <circle cx="82" cy="72" r="0.3" />
        </g>
        <g className="wire wire-e">
          <path d="M63 -2 L76 5 L72 19 L58 14 Z" />
          <path d="M76 5 L88 13 L83 27 L72 19" />
          <circle cx="76" cy="5" r="0.26" />
          <circle cx="72" cy="19" r="0.26" />
        </g>
      </svg>
      <div className="visual-components" aria-hidden="true">
        <div className="hud-card hud-a">
          <span /><span /><span /><span />
        </div>
        <div className="hud-card hud-b">
          <span /><span /><span />
        </div>
        <div className="hud-card hud-c">
          <span /><span /><span /><span />
        </div>
      </div>
      <svg className="remediation-pipeline" viewBox="0 0 760 140" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs>
          <linearGradient id="topValGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--accent)" />
            <stop offset="55%" stopColor="var(--accent-2)" />
            <stop offset="100%" stopColor="var(--green)" />
          </linearGradient>
        </defs>
        <g className="valflow top-valflow" transform="translate(0 22)">
          <path id="topValPath" d="M72 28 H380 H688" fill="none" className="pipelineBase" />
          <path d="M72 28 H688" fill="none" stroke="url(#topValGrad)"
            strokeDasharray="7 12" className="pipelineActive valDash" style={{ animationPlayState: ap }} />
          {!paused && (
            <circle r="4.2" fill="#eafdff" className="pktGlow">
              <animateMotion dur="3.4s" repeatCount="indefinite">
                <mpath href="#topValPath" />
              </animateMotion>
            </circle>
          )}
          {[
            { x: 72, t: 'Logs', sub: 'INGEST', c: 'var(--accent)', d: 0 },
            { x: 380, t: 'RCA', sub: 'ANALYZE', c: 'var(--accent-2)', d: 1.75 },
          ].map((st, i) => (
            <g key={i} transform={`translate(${st.x} 28)`}>
              {!paused && <circle r="15" fill="none" stroke={st.c} strokeWidth="1.4" className="stageRing" style={{ animationDelay: `${st.d}s` }} />}
              <circle r="15" fill="var(--bg-1)" stroke={st.c} strokeOpacity="0.86" strokeWidth="2" />
              <circle r="5" fill={st.c} />
              <text y="45" textAnchor="middle" className="valLabel">{st.t}</text>
              <text y="63" textAnchor="middle" className="valStage">{st.sub}</text>
            </g>
          ))}
          <g transform="translate(688 28)">
            {!paused && <circle r="21" fill="none" stroke="var(--green)" strokeWidth="1.5" className="stageRing" style={{ animationDelay: '3.3s' }} />}
            <path d="M0 -19 L17 -10.5 V3 Q17 18 0 23 Q-17 18 -17 3 V-10.5 Z" fill="var(--green)" fillOpacity="0.18"
              stroke="var(--green)" strokeWidth="2.2" className="shield" style={{ animationPlayState: ap }} />
            <path d="M-7 1 L-2 7 L8 -8" fill="none" stroke="var(--green)" strokeWidth="2.6"
              strokeLinecap="round" strokeLinejoin="round" />
            <text y="51" textAnchor="middle" className="valLabel valLabelOk">Validated Fix</text>
            <text y="69" textAnchor="middle" className="valStage valStageOk">DEPLOY</text>
          </g>
        </g>
      </svg>
      <svg className="visual-svg" viewBox="0 0 900 1000" preserveAspectRatio="xMinYMid meet" aria-hidden="true">
        <defs>
          <radialGradient id="coreGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.95" />
            <stop offset="42%" stopColor="var(--accent-2)" stopOpacity="0.6" />
            <stop offset="100%" stopColor="var(--accent-2)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="feedGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.12" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.7" />
          </linearGradient>
          <linearGradient id="valGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--accent)" />
            <stop offset="55%" stopColor="var(--accent-2)" />
            <stop offset="100%" stopColor="var(--green)" />
          </linearGradient>
          <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>

        {/* ---- knowledge graph (back layer) ---- */}
        {graph && (
          <g className="graph">
            {net.edges.map(([a, b], i) => (
              <line key={i} x1={net.pts[a].x} y1={net.pts[a].y} x2={net.pts[b].x} y2={net.pts[b].y}
                stroke="var(--accent)" strokeOpacity="0.16" strokeWidth="1" />
            ))}
            {net.pts.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="var(--accent)" fillOpacity="0.34"
                className="gnode" style={{ animationDelay: `${(i % 9) * 0.4}s`, animationPlayState: ap }} />
            ))}
          </g>
        )}

        {/* ---- infra mesh (node-to-node) ---- */}
        <g>
          {mesh.map(([a, b], i) => (
            <line key={i} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y}
              stroke="var(--accent)" strokeOpacity="0.18" strokeWidth="1" strokeDasharray="2 6" />
          ))}
        </g>

        {/* ---- feed lines: infra -> core (logs ingested) ---- */}
        <g>
          {nodes.map((n, i) => {
            const id = `feed${i}`;
            const d = `M${n.x} ${n.y} Q${(n.x + CORE.x) / 2} ${(n.y + CORE.y) / 2 - 30} ${CORE.x} ${CORE.y}`;
            return (
              <g key={i}>
                <path id={id} d={d} fill="none" stroke="url(#feedGrad)" strokeWidth="1.5" />
                {logs && !paused && (
                  <circle r="2.8" fill="var(--accent)" className="pktGlow">
                    <animateMotion dur={`${3.2 + i * 0.5}s`} repeatCount="indefinite" rotate="auto" begin={`${i * 0.6}s`}>
                      <mpath href={`#${id}`} />
                    </animateMotion>
                  </circle>
                )}
              </g>
            );
          })}
        </g>

        {/* ---- AI reasoning core ---- */}
        <g className="core" transform={`translate(${CORE.x} ${CORE.y})`}>
          <circle r="140" fill="url(#coreGrad)" className="coreHalo" style={{ animationPlayState: ap }} />
          <circle r="118" fill="none" stroke="var(--accent)" strokeOpacity="0.22" strokeWidth="1"
            strokeDasharray="3 9" className="ringSlow" style={{ animationPlayState: ap }} />
          <circle r="92" fill="none" stroke="var(--accent-2)" strokeOpacity="0.4" strokeWidth="1.4"
            strokeDasharray="22 12" className="ringFast" style={{ animationPlayState: ap }} />
          <circle r="62" fill="none" stroke="var(--accent)" strokeOpacity="0.65" strokeWidth="1.4"
            strokeDasharray="2 7" className="ringSlow" style={{ animationPlayState: ap }} />
          <circle r="30" fill="var(--accent)" fillOpacity="0.16" className="corePulse" style={{ animationPlayState: ap }} />
          <circle r="30" fill="none" stroke="var(--accent)" strokeOpacity="0.9" strokeWidth="1.5" />
          <circle r="6" fill="var(--accent)" className="coreDot" filter="url(#soft)" style={{ animationPlayState: ap }} />
          <circle r="3.4" fill="#eafdff" />
        </g>

        {/* ---- remediation pipeline: logs -> RCA -> validated fix ---- */}
        <g className="valflow" transform="translate(88 790)">
          <rect x="-28" y="-28" width="812" height="118" rx="26" className="pipelineGlass" />
          <path id="valPath" d="M64 22 H392 H728" fill="none" className="pipelineBase" />
          <path d="M64 22 H728" fill="none" stroke="url(#valGrad)"
            strokeDasharray="7 12" className="pipelineActive valDash" style={{ animationPlayState: ap }} />
          {!paused && (
            <circle r="4.2" fill="#eafdff" className="pktGlow">
              <animateMotion dur="3.4s" repeatCount="indefinite">
                <mpath href="#valPath" />
              </animateMotion>
            </circle>
          )}
          {[
            { x: 64, t: 'Logs', sub: 'INGEST', c: 'var(--accent)', d: 0 },
            { x: 392, t: 'RCA', sub: 'ANALYZE', c: 'var(--accent-2)', d: 1.75 },
          ].map((st, i) => (
            <g key={i} transform={`translate(${st.x} 22)`}>
              {!paused && <circle r="15" fill="none" stroke={st.c} strokeWidth="1.4" className="stageRing" style={{ animationDelay: `${st.d}s` }} />}
              <circle r="15" fill="var(--bg-1)" stroke={st.c} strokeOpacity="0.86" strokeWidth="2" />
              <circle r="5" fill={st.c} />
              <text y="45" textAnchor="middle" className="valLabel">{st.t}</text>
              <text y="63" textAnchor="middle" className="valStage">{st.sub}</text>
            </g>
          ))}
          {/* validated fix — shield */}
          <g transform="translate(728 22)">
            {!paused && <circle r="21" fill="none" stroke="var(--green)" strokeWidth="1.5" className="stageRing" style={{ animationDelay: '3.3s' }} />}
            <path d="M0 -19 L17 -10.5 V3 Q17 18 0 23 Q-17 18 -17 3 V-10.5 Z" fill="var(--green)" fillOpacity="0.18"
              stroke="var(--green)" strokeWidth="2.2" className="shield" style={{ animationPlayState: ap }} />
            <path d="M-7 1 L-2 7 L8 -8" fill="none" stroke="var(--green)" strokeWidth="2.6"
              strokeLinecap="round" strokeLinejoin="round" />
            <text y="51" textAnchor="middle" className="valLabel valLabelOk">Validated Fix</text>
            <text y="69" textAnchor="middle" className="valStage valStageOk">DEPLOY</text>
          </g>
        </g>
      </svg>

      {/* infra node chips on top of svg */}
      <svg className="visual-svg nodes-layer" viewBox="0 0 900 1000" preserveAspectRatio="xMinYMid meet" aria-hidden="true">
        {nodes.map((n, i) => (
          <g key={i} transform={`translate(${n.x} ${n.y})`}>
            <g className="infra" style={{ animationDelay: `${i * 0.7}s`, animationPlayState: ap }}>
              <circle r="23" fill="var(--bg-1)" stroke="var(--line)" strokeWidth="1.3" />
              <circle r="23" fill="none" stroke="var(--accent)" strokeOpacity="0.45" strokeWidth="1" className="infraRing" style={{ animationDelay: `${i * 0.7}s`, animationPlayState: ap }} />
              <g className="infraIcon">
                <InfraGlyph kind={n.kind} />
              </g>
              <text y="40" textAnchor="middle" className="infraLabel">{n.label}</text>
            </g>
          </g>
        ))}
      </svg>

    </div>
  );
}

window.AuthVisual = AuthVisual;


/* ============================ FORMS ============================ */
// auth-forms.jsx — Login & Register screens

/* ---------- icons (simple, standard) ---------- */
const Icon = {
  mail: (p) => (<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...p}><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m3.5 7 8.5 6 8.5-6" /></svg>),
  lock: (p) => (<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...p}><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></svg>),
  eye: (p) => (<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg>),
  eyeOff: (p) => (<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M3 3l18 18" /><path d="M10.6 6.2A9.7 9.7 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 3.9M6.2 6.3A17 17 0 0 0 2 12s3.6 7 10 7a9.6 9.6 0 0 0 4-.85" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></svg>),
  alert: (p) => (<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M12 3 2.5 20h19L12 3Z" /><path d="M12 9.5v4.5" /><circle cx="12" cy="17" r="0.6" fill="currentColor" /></svg>),
  shield: (p) => (<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M12 3 5 6v5c0 4.3 2.9 7.6 7 9 4.1-1.4 7-4.7 7-9V6l-7-3Z" /></svg>),
  check: (p) => (<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="m5 12.5 4 4 10-10.5" /></svg>),
  warn: (p) => (<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5M12 16h.01" /></svg>),
  arrow: (p) => (<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M5 12h13M13 6l6 6-6 6" /></svg>),
};

function BrandMark() {
  // concentric "lens" reading a root node — original geometric mark
  return (
    <svg viewBox="0 0 40 40" fill="none">
      <defs>
        <linearGradient id="bm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--accent)" /><stop offset="100%" stopColor="var(--accent-2)" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="38" height="38" rx="11" fill="oklch(0.2 0.02 248)" stroke="var(--panel-edge)" />
      <circle cx="20" cy="20" r="11" fill="none" stroke="url(#bm)" strokeWidth="2" />
      <circle cx="20" cy="20" r="5.5" fill="none" stroke="var(--accent)" strokeWidth="1.4" opacity="0.7" />
      <circle cx="20" cy="20" r="2" fill="var(--accent)" />
      <path d="M20 9V4M20 36v-5M9 20H4M36 20h-5" stroke="var(--accent)" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}

function Brand() {
  return (
    <div className="brand">
      <div className="brand-mark"><BrandMark /></div>
      <div>
        <div className="brand-name">RootLens<b> AI</b></div>
      </div>
    </div>
  );
}

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGISTERED = ['admin@rootlens.ai', 'dev@rootlens.ai', 'sre@rootlens.ai'];
const DEMO = { email: 'dev@rootlens.ai', pw: 'Validate@2026' };

/* =================== LOGIN =================== */
function useEntrance() {
  const [enter, setEnter] = useState(true);
  useEffect(() => { const id = setTimeout(() => setEnter(false), 650); return () => clearTimeout(id); }, []);
  return enter ? 'swap-enter' : '';
}

function Login({ onRegister, onSuccess }) {
  const enterCls = useEntrance();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const [touched, setTouched] = useState({});
  const [fails, setFails] = useState(0);
  const [locked, setLocked] = useState(false);
  const [err, setErr] = useState(null); // 'cred' | null
  const [loading, setLoading] = useState(false);

  const emailBad = touched.email && !emailRe.test(email);

  const submit = (e) => {
    e.preventDefault();
    if (locked) return;
    setTouched({ email: true, pw: true });
    if (!emailRe.test(email) || pw.length < 1) { setErr(pw.length < 1 || !emailRe.test(email) ? 'cred' : null); return; }
    setLoading(true); setErr(null);
    setTimeout(() => {
      const ok = email.trim().toLowerCase() === DEMO.email && pw === DEMO.pw;
      if (ok) { setLoading(false); onSuccess(); return; }
      const n = fails + 1;
      setFails(n); setLoading(false);
      if (n >= 5) { setLocked(true); setErr('lock'); } else setErr('cred');
    }, 900);
  };

  return (
    <form className={`auth-form ${enterCls}`} onSubmit={submit} noValidate>
      <Brand />
      <div className="head">
        <h1>Welcome back</h1>
        <p>Sign in to continue to your RootLens workspace.</p>
      </div>

      {err === 'cred' && (
        <div className="alert err" role="alert">
          <span className="ai"><Icon.alert /></span>
          <span>
            <strong>Invalid credentials</strong>
            <span className="mono">{5 - fails} attempt{5 - fails === 1 ? '' : 's'} remaining before lock</span>
          </span>
        </div>
      )}
      {err === 'lock' && (
        <div className="alert lock" role="alert">
          <span className="ai"><Icon.lock /></span>
          <span>
            <strong>Account locked</strong>
            <span className="mono">5 failed attempts · retry in 15:00 or reset access</span>
          </span>
        </div>
      )}

      <div className={`field ${emailBad ? 'bad' : ''}`}>
        <label htmlFor="l-email">Work email</label>
        <div className="inputwrap">
          <span className="ic"><Icon.mail /></span>
          <input id="l-email" type="email" placeholder="you@company.com" autoComplete="username"
            value={email} disabled={locked}
            onChange={(e) => { setEmail(e.target.value); if (err === 'cred') setErr(null); }}
            onBlur={() => setTouched(t => ({ ...t, email: true }))} />
        </div>
        {emailBad && <div className="fmsg bad"><Icon.warn /> Enter a valid email address</div>}
      </div>

      <div className="field">
        <label htmlFor="l-pw">Password</label>
        <div className="inputwrap">
          <span className="ic"><Icon.lock /></span>
          <input id="l-pw" type={show ? 'text' : 'password'} placeholder="••••••••" autoComplete="current-password"
            value={pw} disabled={locked}
            onChange={(e) => { setPw(e.target.value); if (err === 'cred') setErr(null); }} />
          <button type="button" className="reveal" tabIndex={-1} onClick={() => setShow(s => !s)} aria-label="Toggle password">
            {show ? <Icon.eyeOff /> : <Icon.eye />}
          </button>
        </div>
      </div>

      <div className="row-between">
        <button type="button" className="linklike">Forgot password?</button>
      </div>

      <button className="btn" type="submit" disabled={loading || locked}>
        <span className="sheen" />
        {loading ? <><span className="spin" /> Authenticating…</> : <>Sign in <Icon.arrow /></>}
      </button>

      <div className="auth-switch">
        Need an account?{' '}
        <button type="button" className="linklike" onClick={onRegister}>Create account</button>
      </div>

    </form>
  );
}

/* =================== REGISTER =================== */
function scorePw(pw) {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(s, 4);
}
const PW_LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong'];
const PW_COLORS = ['var(--muted)', 'var(--red)', 'var(--amber)', 'oklch(0.78 0.13 120)', 'var(--green)'];

function Register({ onLogin, onSuccess }) {
  const enterCls = useEntrance();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [dupe, setDupe] = useState(false);

  const score = scorePw(pw);
  const emailBad = touched.email && !emailRe.test(email);
  const emailDupe = dupe || (touched.email && emailRe.test(email) && REGISTERED.includes(email.trim().toLowerCase()));
  const pwWeak = touched.pw && pw.length > 0 && score < 2;
  const mismatch = touched.confirm && confirm.length > 0 && confirm !== pw;
  const valid = emailRe.test(email) && !REGISTERED.includes(email.trim().toLowerCase()) && score >= 2 && confirm === pw && pw.length > 0;

  const submit = (e) => {
    e.preventDefault();
    setTouched({ email: true, pw: true, confirm: true });
    if (emailRe.test(email) && REGISTERED.includes(email.trim().toLowerCase())) { setDupe(true); return; }
    if (!valid) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); onSuccess(); }, 1100);
  };

  return (
    <form className={`auth-form ${enterCls}`} onSubmit={submit} noValidate>
      <Brand />
      <div className="head">
        <h1>Create account</h1>
        <p>Set up access for your RootLens workspace.</p>
      </div>

      <div className={`field ${(emailBad || emailDupe) ? 'bad' : ''}`}>
        <label htmlFor="r-email">Work email</label>
        <div className="inputwrap">
          <span className="ic"><Icon.mail /></span>
          <input id="r-email" type="email" placeholder="you@company.com" autoComplete="username"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setDupe(false); }}
            onBlur={() => setTouched(t => ({ ...t, email: true }))} />
        </div>
        {emailBad && <div className="fmsg bad"><Icon.warn /> That doesn’t look like a valid email</div>}
        {emailDupe && !emailBad && <div className="fmsg bad"><Icon.warn /> An account with this email already exists</div>}
      </div>

      <div className={`field ${pwWeak ? 'bad' : (score >= 3 ? 'good' : '')}`}>
        <label htmlFor="r-pw">Password</label>
        <div className="inputwrap">
          <span className="ic"><Icon.lock /></span>
          <input id="r-pw" type={show ? 'text' : 'password'} placeholder="At least 8 characters" autoComplete="new-password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            onBlur={() => setTouched(t => ({ ...t, pw: true }))} />
          <button type="button" className="reveal" tabIndex={-1} onClick={() => setShow(s => !s)} aria-label="Toggle password">
            {show ? <Icon.eyeOff /> : <Icon.eye />}
          </button>
        </div>
        {pw.length > 0 && (
          <div className={`strength s${score}`}>
            <div className="bars"><span></span><span></span><span></span><span></span></div>
            <div className="lbl">
              <span className="name" style={{ color: PW_COLORS[score] }}>{PW_LABELS[score] || 'Too short'}</span>
              <span style={{ color: 'var(--faint)' }}>8+ chars · case · number · symbol</span>
            </div>
          </div>
        )}
        {pwWeak && <div className="fmsg bad"><Icon.warn /> Add length, a number and a symbol</div>}
      </div>

      <div className={`field ${mismatch ? 'bad' : (confirm.length > 0 && confirm === pw ? 'good' : '')}`}>
        <label htmlFor="r-confirm">Confirm password</label>
        <div className="inputwrap">
          <span className="ic"><Icon.shield /></span>
          <input id="r-confirm" type={show ? 'text' : 'password'} placeholder="Re-enter password" autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            onBlur={() => setTouched(t => ({ ...t, confirm: true }))} />
        </div>
        {mismatch && <div className="fmsg bad"><Icon.warn /> Passwords don’t match</div>}
        {!mismatch && confirm.length > 0 && confirm === pw && <div className="fmsg good"><Icon.check /> Passwords match</div>}
      </div>

      <button className="btn" type="submit" disabled={loading}>
        <span className="sheen" />
        {loading ? <><span className="spin" /> Provisioning workspace…</> : <>Create account <Icon.arrow /></>}
      </button>

      <div className="auth-switch">
        Already have an account?{' '}
        <button type="button" className="linklike" onClick={onLogin}>Sign in</button>
      </div>

    </form>
  );
}

window.Login = Login;
window.Register = Register;
window.AuthIcon = Icon;


/* ============================ DASHBOARD ============================ */
const INCIDENTS = [
  {
    id: 'INC-4281',
    title: 'Checkout API crash loop',
    service: 'payments-api',
    severity: 'P1',
    status: 'RCA ready',
    confidence: 92,
    source: 'Kubernetes',
    age: '18m',
    signal: 'CrashLoopBackOff after config rollout',
  },
  {
    id: 'INC-4277',
    title: 'Worker queue latency spike',
    service: 'queue-worker',
    severity: 'P2',
    status: 'Analyzing',
    confidence: 74,
    source: 'CI/CD',
    age: '42m',
    signal: 'Retry storm from failed webhook batch',
  },
  {
    id: 'INC-4272',
    title: 'Ingress 502 burst',
    service: 'edge-gateway',
    severity: 'P2',
    status: 'Fix validated',
    confidence: 88,
    source: 'Docker',
    age: '1h',
    signal: 'Upstream pod readiness mismatch',
  },
];

const EVIDENCE = [
  ['12:04', 'Docker compose config valid; env interpolation complete'],
  ['12:07', 'Kubelet reported CrashLoopBackOff on payments-api-7f6d'],
  ['12:09', 'Last deploy changed REDIS_URL secret reference'],
  ['12:12', 'Validation engine confirmed rollback patch'],
];

function Metric({ label, value, note, tone = 'accent' }) {
  return (
    <div className={`metric metric-${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <em>{note}</em>
    </div>
  );
}

function IncidentRow({ incident, active, onSelect }) {
  return (
    <button className={`incident-row ${active ? 'active' : ''}`} type="button" onClick={onSelect}>
      <span className={`sev sev-${incident.severity.toLowerCase()}`}>{incident.severity}</span>
      <span className="incident-main">
        <strong>{incident.title}</strong>
        <em>{incident.service} / {incident.source} / {incident.age}</em>
      </span>
      <span className="incident-state">
        <b>{incident.status}</b>
        <i>{incident.confidence}%</i>
      </span>
    </button>
  );
}

function ConfidenceRing({ value }) {
  return (
    <div className="confidence-ring">
      <svg viewBox="0 0 42 42" aria-hidden="true">
        <circle cx="21" cy="21" r="15.5" className="ring-bg" />
        <circle cx="21" cy="21" r="15.5" className="ring-fg" pathLength="100" strokeDasharray={`${value} ${100 - value}`} />
      </svg>
      <span>{value}%</span>
    </div>
  );
}

function DashboardBackdrop() {
  return (
    <div className="dashboard-backdrop" aria-hidden="true">
      <svg viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="dashThread" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.05" />
            <stop offset="46%" stopColor="var(--accent)" stopOpacity="0.38" />
            <stop offset="100%" stopColor="var(--accent-2)" stopOpacity="0.08" />
          </linearGradient>
        </defs>
        <g className="dash-thread">
          <path d="M70 590 L250 476 L410 512 L596 356 L742 420 L1015 246 L1168 280" />
          <path d="M136 118 L296 194 L492 160 L674 274 L856 206 L1110 126" />
          <path d="M196 694 L296 504 L486 614 L594 356 L786 602 L1020 552" />
          <path d="M936 68 L1014 246 L1090 458 L1178 628" />
        </g>
        <g className="dash-points">
          <circle cx="250" cy="476" r="4" />
          <circle cx="596" cy="356" r="5" />
          <circle cx="742" cy="420" r="3.5" />
          <circle cx="1015" cy="246" r="4" />
          <circle cx="492" cy="160" r="3" />
        </g>
        <path className="dash-scan" d="M90 590 L250 476 L410 512 L596 356 L742 420 L1015 246 L1168 280" />
      </svg>
    </div>
  );
}

function DashboardScreen({ onSignOut }) {
  const [activeId, setActiveId] = useState(INCIDENTS[0].id);
  const selected = INCIDENTS.find((item) => item.id === activeId) || INCIDENTS[0];

  return (
    <main className="dashboard-shell">
      <header className="dash-topbar">
        <Brand />
        <nav className="dash-tabs" aria-label="Dashboard sections">
          <button className="active" type="button">Incidents</button>
          <button type="button">RCA</button>
          <button type="button">Fixes</button>
          <button type="button">Reports</button>
        </nav>
        <button className="dash-signout" type="button" onClick={onSignOut}>Sign out</button>
      </header>

      <section className="dash-hero">
        <div>
          <p className="dash-eyebrow">Incident console</p>
          <h1>RootLens operational view</h1>
          <p>Monitor incidents, inspect RCA confidence, and ship validated DevOps fixes from one focused workspace.</p>
        </div>
        <div className="dash-live">
          <span className="live-dot" />
          Validation engine online
        </div>
      </section>

      <section className="dash-metrics" aria-label="Incident metrics">
        <Metric label="Open incidents" value="7" note="2 critical" />
        <Metric label="RCA confidence" value="92%" note="active case" tone="blue" />
        <Metric label="Validated fixes" value="14" note="this week" tone="green" />
        <Metric label="Mean triage" value="11m" note="-38% today" />
      </section>

      <section className="dash-grid">
        <div className="dash-panel incident-list">
          <div className="section-head">
            <div>
              <h2>Incident queue</h2>
              <p>Live DevOps signals ranked by impact.</p>
            </div>
            <span>3 active</span>
          </div>
          <div className="incident-stack">
            {INCIDENTS.map((incident) => (
              <IncidentRow
                key={incident.id}
                incident={incident}
                active={incident.id === selected.id}
                onSelect={() => setActiveId(incident.id)}
              />
            ))}
          </div>
        </div>

        <div className="dash-panel rca-panel">
          <div className="section-head">
            <div>
              <h2>{selected.id}</h2>
              <p>{selected.signal}</p>
            </div>
            <ConfidenceRing value={selected.confidence} />
          </div>
          <div className="rca-summary">
            <span className="summary-pill">{selected.severity}</span>
            <span>{selected.service}</span>
            <span>{selected.status}</span>
          </div>
          <div className="cause-box">
            <span>Likely root cause</span>
            <strong>Configuration secret reference changed during rollout, causing the container to restart before readiness probes can pass.</strong>
          </div>
          <div className="evidence-list">
            {EVIDENCE.map(([time, text]) => (
              <div className="evidence-item" key={time}>
                <time>{time}</time>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="dash-panel fix-panel">
          <div className="section-head">
            <div>
              <h2>Validated fix</h2>
              <p>Rollback patch verified against deployment rules.</p>
            </div>
            <span className="fix-ready">Ready</span>
          </div>
          <pre className="fix-code">{`kubectl rollout undo deploy/payments-api
kubectl annotate deploy/payments-api \\
  rootlens.ai/validated-fix=INC-4281`}</pre>
          <div className="fix-actions">
            <button type="button"><Icon.check />Deploy fix</button>
            <button type="button">Export report <Icon.arrow /></button>
          </div>
        </div>
      </section>
    </main>
  );
}


/* ============================ APP ============================ */
// auth-app.jsx — composition: visual + panel + screen routing + tweaks

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": ["#3fd0d8", "#4a8bf0"],
  "animate": true,
  "showLogs": true,
  "showGraph": false,
  "graphDensity": "sparse"
}/*EDITMODE-END*/;

const ACCENT_PRESETS = [
  ["#3fd0d8", "#4a8bf0"], // teal → blue (default)
  ["#34e0c4", "#27a6e6"], // mint → cyan
  ["#5ad1ff", "#6f7bf2"], // sky → indigo
  ["#2fb8c6", "#3f6fe0"], // deep teal → royal
];

function hexToOklchVars(hexA, hexB) {
  // set both accents; derive deep + glow from accent A
  return { a: hexA, b: hexB };
}

function CursorTrail({ grid = 18, max = 34 }) {
  const [cells, setCells] = useState([]);
  const last = useRef('');
  const nextId = useRef(0);

  useEffect(() => {
    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const x = Math.round(e.clientX / grid) * grid;
      const y = Math.round(e.clientY / grid) * grid;
      const key = `${x}:${y}`;
      if (key === last.current) return;
      last.current = key;

      const id = nextId.current++;
      const cell = { id, x, y };
      setCells((prev) => [cell, ...prev.filter((p) => p.x !== x || p.y !== y)].slice(0, max));
      window.setTimeout(() => {
        setCells((prev) => prev.filter((p) => p.id !== id));
      }, 1080);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [grid, max]);

  return (
    <div className="cursor-trail" aria-hidden="true">
      {cells.map((cell, i) => (
        <span
          key={cell.id}
          className="trail-cell"
          style={{ left: `${cell.x}px`, top: `${cell.y}px`, '--i': i }}
        />
      ))}
    </div>
  );
}

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [screen, setScreen] = useState('login'); // login | register | dashboard
  const [success, setSuccess] = useState(null);   // null | 'signing' | 'creating'

  // apply accent vars to :root
  useEffect(() => {
    const [a, b] = Array.isArray(t.accent) ? t.accent : ACCENT_PRESETS[0];
    const r = document.documentElement.style;
    r.setProperty('--accent', a);
    r.setProperty('--accent-2', b);
    r.setProperty('--accent-deep', a);
    r.setProperty('--accent-glow', a + '8c');
  }, [t.accent]);

  const go = (s) => { setSuccess(null); setScreen(s); };

  const onSuccess = (kind) => {
    setSuccess(kind);
    setTimeout(() => {
      setSuccess('done');
      setTimeout(() => {
        setSuccess(null);
        setScreen(kind === 'creating' ? 'login' : 'dashboard');
      }, 1200);
    }, 1100);
  };

  const isDashboard = screen === 'dashboard';

  return (
    <div className={`stage ${isDashboard ? 'dashboard-stage' : ''}`}>
      {isDashboard ? (
        <>
          <DashboardBackdrop />
          <FloatingParticles count={56} />
          <div className="visual-grain" />
        </>
      ) : (
        <AuthVisual
          density={t.graphDensity}
          logs={t.showLogs}
          graph={t.showGraph}
          paused={!t.animate}
        />
      )}
      <CursorTrail />

      {isDashboard ? (
        <DashboardScreen onSignOut={() => go('login')} />
      ) : (
        <>
          {/* panel side */}
          <div className="panelwrap">
        <div className="panel swap">
          {screen === 'login'
            ? <Login key="login" onRegister={() => go('register')} onSuccess={() => onSuccess('signing')} />
            : <Register key="register" onLogin={() => go('login')} onSuccess={() => onSuccess('creating')} />}

          {success && (
            <div className="success-veil">
              {success === 'done'
                ? <SuccessMark kind={screen} />
                : <><div className="ring" /><p>{success === 'creating' ? 'provisioning RCA workspace…' : 'validating credentials…'}</p></>}
            </div>
          )}
        </div>
      </div>

      <TweaksPanel>
        <TweakSection label="Accent" />
        <TweakColor label="Blue-teal" value={t.accent} options={ACCENT_PRESETS}
          onChange={(v) => setTweak('accent', v)} />
        <TweakSection label="Atmosphere" />
        <TweakToggle label="Animations" value={t.animate} onChange={(v) => setTweak('animate', v)} />
        <TweakToggle label="Log streams" value={t.showLogs} onChange={(v) => setTweak('showLogs', v)} />
        <TweakToggle label="Knowledge graph" value={t.showGraph} onChange={(v) => setTweak('showGraph', v)} />
        <TweakRadio label="Graph density" value={t.graphDensity}
          options={['sparse', 'normal', 'dense']}
          onChange={(v) => setTweak('graphDensity', v)} />
      </TweaksPanel>
        </>
      )}
    </div>
  );
}

function SuccessMark({ kind }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <svg className="ok-mark" viewBox="0 0 56 56" fill="none" style={{ marginBottom: 16 }}>
        <circle cx="28" cy="28" r="25" fill="none" stroke="var(--green)" strokeWidth="2" opacity="0.4" />
        <circle cx="28" cy="28" r="25" fill="var(--green)" fillOpacity="0.1" />
        <path d="M17 28.5 L25 36 L40 20" fill="none" stroke="var(--green)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <p>{kind === 'register' ? 'workspace ready · sign in to continue' : 'authenticated · launching console'}</p>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
