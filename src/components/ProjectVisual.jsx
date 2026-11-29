import { useId } from 'react';

// Bespoke schematic illustrations for each build. Pure inline SVG.
const STROKE = 'rgba(244,244,246,0.22)';
const FAINT = 'rgba(244,244,246,0.08)';
const CRIMSON = '#FF2A54';
const label = { fontFamily: '"JetBrains Mono", monospace', fontSize: 8, letterSpacing: '0.16em', fill: '#5A5A68' };

function Grid({ w = 400, h = 220, step = 20 }) {
  const lines = [];
  for (let x = step; x < w; x += step) lines.push(<line key={`x${x}`} x1={x} y1="0" x2={x} y2={h} />);
  for (let y = step; y < h; y += step) lines.push(<line key={`y${y}`} x1="0" y1={y} x2={w} y2={y} />);
  return (
    <g stroke={FAINT} strokeWidth="0.5">
      {lines}
    </g>
  );
}

function Flare() {
  const id = useId().replace(/:/g, '');
  const particles = [
    [118, 64], [292, 72], [96, 150], [306, 160], [150, 40], [262, 186], [330, 112], [72, 108], [240, 34], [168, 190],
  ];
  return (
    <svg viewBox="0 0 400 220" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={`${id}-f`}>
          <stop offset="0" stopColor="#FFE3E9" stopOpacity="0.95" />
          <stop offset="0.22" stopColor={CRIMSON} stopOpacity="0.6" />
          <stop offset="0.58" stopColor="#8A3FFC" stopOpacity="0.16" />
          <stop offset="1" stopColor="#8A3FFC" stopOpacity="0" />
        </radialGradient>
      </defs>
      <Grid />
      <circle cx="200" cy="110" r="86" fill={`url(#${id}-f)`} className="svg-breathe" />
      <circle cx="200" cy="110" r="34" fill="none" stroke={CRIMSON} strokeOpacity="0.7" strokeDasharray="2 5" className="svg-spin" />
      <circle cx="200" cy="110" r="58" fill="none" stroke={STROKE} strokeDasharray="1 7" className="svg-spin-rev" />
      <circle cx="200" cy="110" r="82" fill="none" stroke={FAINT} />
      <line x1="200" y1="14" x2="200" y2="206" stroke={FAINT} />
      <line x1="104" y1="110" x2="296" y2="110" stroke={FAINT} />
      <g className="svg-drift">
        {particles.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.6 : 1} fill={i % 2 ? '#F4F4F6' : CRIMSON} opacity={0.35 + (i % 4) * 0.12} />
        ))}
      </g>
      <text x="16" y="22" style={label}>μG FLAME FRONT · SPHERICAL</text>
      <text x="16" y="206" style={label}>BUOYANCY → 0</text>
      <text x="384" y="206" textAnchor="end" style={{ ...label, fill: CRIMSON }}>NASA SPACE APPS</text>
    </svg>
  );
}

function Aura() {
  return (
    <svg viewBox="0 0 400 220" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
      <Grid />
      <polyline
        points="20,130 80,130 96,130 106,96 116,160 128,62 140,150 150,130 214,130 226,130 234,112 244,142 252,130 380,130"
        fill="none"
        stroke={CRIMSON}
        strokeWidth="1.5"
        strokeLinejoin="round"
        className="svg-trace"
      />
      <polyline points="20,130 380,130" fill="none" stroke={FAINT} />
      <g className="svg-scan">
        <line x1="20" y1="34" x2="380" y2="34" stroke="#F4F4F6" strokeOpacity="0.22" />
        <rect x="20" y="22" width="360" height="12" fill="#F4F4F6" fillOpacity="0.025" />
      </g>
      <g stroke={CRIMSON} strokeWidth="1" fill="none">
        <path d="M112 50 h-8 v8" />
        <path d="M150 50 h8 v8" />
        <path d="M112 172 h-8 v-8" />
        <path d="M150 172 h8 v-8" />
      </g>
      <text x="104" y="44" style={{ ...label, fill: CRIMSON }}>ROI</text>
      <g stroke={STROKE} fill="none">
        <rect x="292" y="26" width="88" height="40" rx="2" />
        <line x1="300" y1="40" x2="352" y2="40" />
        <line x1="300" y1="50" x2="336" y2="50" />
      </g>
      <text x="16" y="22" style={label}>MULTIMODAL · TRIAGE</text>
      <text x="16" y="206" style={label}>LORA · PEFT</text>
      <text x="384" y="206" textAnchor="end" style={label}>VALIDATED INPUT</text>
    </svg>
  );
}

function ThreeD() {
  // Isometric wire cube + axis gizmo + perspective floor
  return (
    <svg viewBox="0 0 400 220" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
      <g stroke={FAINT} strokeWidth="0.6">
        {Array.from({ length: 11 }).map((_, i) => (
          <line key={`p${i}`} x1={200} y1={120} x2={-100 + i * 60} y2={230} />
        ))}
        {[150, 172, 196, 222].map((y) => (
          <line key={`h${y}`} x1="0" y1={y} x2="400" y2={y} />
        ))}
      </g>
      <g className="svg-breathe">
        <g fill="none" stroke="#F4F4F6" strokeOpacity="0.55" strokeWidth="1">
          <path d="M200 40 L252 70 L252 130 L200 160 L148 130 L148 70 Z" />
          <path d="M200 40 L200 100 M200 100 L252 70 M200 100 L148 70" strokeOpacity="0.25" strokeDasharray="3 3" />
          <path d="M148 130 L200 100 L252 130 M200 100 L200 160" strokeOpacity="0.2" />
        </g>
        <path d="M200 40 L252 70 L200 100 L148 70 Z" fill={CRIMSON} fillOpacity="0.08" stroke={CRIMSON} strokeOpacity="0.8" />
        {[
          [200, 40], [252, 70], [252, 130], [200, 160], [148, 130], [148, 70], [200, 100],
        ].map(([x, y]) => (
          <rect key={`${x}${y}`} x={x - 2} y={y - 2} width="4" height="4" fill="#050507" stroke={CRIMSON} />
        ))}
      </g>
      <g transform="translate(340 168)" strokeWidth="1.2">
        <line x1="0" y1="0" x2="22" y2="12" stroke={CRIMSON} />
        <line x1="0" y1="0" x2="-22" y2="12" stroke="#8A3FFC" />
        <line x1="0" y1="0" x2="0" y2="-26" stroke="#F4F4F6" strokeOpacity="0.7" />
        <text x="26" y="18" style={{ ...label, fill: CRIMSON }}>X</text>
        <text x="-32" y="18" style={label}>Z</text>
        <text x="-3" y="-30" style={label}>Y</text>
      </g>
      <text x="16" y="22" style={label}>VIEWPORT · PERSPECTIVE</text>
      <text x="16" y="206" style={label}>GLSL · EXPORT</text>
    </svg>
  );
}

function Flask() {
  const lines = [
    { t: '$ flask --app server run', c: '#F4F4F6' },
    { t: ' * Serving Flask app "server"', c: '#9898A6' },
    { t: ' * Running on http://127.0.0.1:5000', c: '#9898A6' },
    { t: 'GET  /api/status        200', c: '#5A5A68' },
    { t: 'POST /api/run           200', c: '#5A5A68' },
  ];
  return (
    <svg viewBox="0 0 400 220" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
      <Grid />
      <rect x="28" y="30" width="344" height="160" rx="4" fill="#07070A" fillOpacity="0.8" stroke={STROKE} />
      <line x1="28" y1="50" x2="372" y2="50" stroke={FAINT} />
      <circle cx="42" cy="40" r="2.5" fill={CRIMSON} />
      <circle cx="52" cy="40" r="2.5" fill="#5A5A68" />
      <circle cx="62" cy="40" r="2.5" fill="#5A5A68" />
      <text x="356" y="43" textAnchor="end" style={label}>~/628-studio/tools</text>
      {lines.map((l, i) => (
        <text
          key={l.t}
          x="42"
          y={74 + i * 20}
          className="svg-type"
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 10,
            fill: l.c,
            animationDelay: `${i * 0.5}s`,
          }}
        >
          {l.t}
        </text>
      ))}
      <rect x="42" y="166" width="7" height="12" fill={CRIMSON} className="anim-blink" />
    </svg>
  );
}

function Hardware() {
  const blades = Array.from({ length: 7 });
  return (
    <svg viewBox="0 0 400 220" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
      <Grid />
      {/* Filter mesh */}
      <g stroke={FAINT}>
        {Array.from({ length: 14 }).map((_, i) => (
          <line key={i} x1={58 + i * 6} y1="40" x2={58 + i * 6} y2="180" />
        ))}
      </g>
      <rect x="56" y="40" width="82" height="140" fill="none" stroke={STROKE} />
      {/* Fan */}
      <g transform="translate(200 110)">
        <rect x="-62" y="-62" width="124" height="124" rx="10" fill="none" stroke={STROKE} />
        <circle r="56" fill="none" stroke={FAINT} />
        <g className="svg-spin-fast">
          {blades.map((_, i) => (
            <path
              key={i}
              d="M0 -10 C 16 -18, 30 -38, 18 -52 C 6 -44, 0 -26, 0 -10 Z"
              fill="#F4F4F6"
              fillOpacity="0.07"
              stroke="#F4F4F6"
              strokeOpacity="0.4"
              transform={`rotate(${(360 / blades.length) * i})`}
            />
          ))}
          <circle r="11" fill="#07070A" stroke={CRIMSON} />
        </g>
        <circle r="3" fill={CRIMSON} />
      </g>
      {/* Airflow */}
      <g stroke={CRIMSON} strokeOpacity="0.7" fill="none">
        <path d="M268 80 H360" className="svg-flow" />
        <path d="M268 110 H372" className="svg-flow" />
        <path d="M268 140 H360" className="svg-flow" />
      </g>
      <text x="16" y="22" style={label}>FORCED-AIR RIG · HIGH-RPM</text>
      <text x="56" y="200" style={label}>DUST FILTER</text>
      <text x="384" y="200" textAnchor="end" style={{ ...label, fill: CRIMSON }}>PL1 / PL2 — TUNED</text>
    </svg>
  );
}

const VISUALS = { flare: Flare, aura: Aura, three: ThreeD, flask: Flask, hardware: Hardware };

export default function ProjectVisual({ id }) {
  const V = VISUALS[id];
  return V ? <V /> : null;
}
