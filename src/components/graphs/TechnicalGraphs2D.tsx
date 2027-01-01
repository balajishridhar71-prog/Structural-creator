import { Fragment, useMemo, useState } from 'react';
import { ALL_GRAPHS, type Graph2DId } from '../../data/curriculum';

interface TechnicalGraphs2DProps {
  graphId: Graph2DId;
  onSelectGraph: (id: Graph2DId) => void;
}

export default function TechnicalGraphs2D({
  graphId,
  onSelectGraph,
}: TechnicalGraphs2DProps) {
  return (
    <div className="flex h-full flex-col bg-white">
      {/* Graph Selector Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-200 px-3 py-2 bg-slate-50/70 panel-scroll">
        {ALL_GRAPHS.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => onSelectGraph(g.id)}
            className={`rounded-md px-2.5 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              graphId === g.id
                ? 'bg-white text-[#0369A1] shadow-xs border border-slate-200'
                : 'text-slate-600 hover:bg-white/70 hover:text-slate-900 border border-transparent'
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* Active Graph Panel */}
      <div className="flex-1 overflow-y-auto p-3.5 panel-scroll">
        {graphId === 'sfd_bmd' && <SfdBmdGraph />}
        {graphId === 'mohr_2d' && <Mohr2DGraph />}
        {graphId === 'buckling_curves' && <BucklingCurvesGraph />}
        {graphId === 'stiffness_heatmap' && <StiffnessHeatmapGraph />}
        {graphId === 'influence_lines' && <InfluenceLinesGraph />}
        {graphId === 'rc_vs_steel' && <RcVsSteelGraph />}
      </div>
    </div>
  );
}

/* ────────────────────── 1. SFD & BMD ────────────────────── */
function SfdBmdGraph() {
  const [beamType, setBeamType] = useState<'ss' | 'cantilever' | 'fixed'>('ss');
  const [loadP, setLoadP] = useState(60); // kN
  const [posRatio, setPosRatio] = useState(0.5); // a/L
  const L = 6; // m

  const data = useMemo(() => {
    const a = beamType === 'cantilever' ? Math.max(0.2, posRatio) * L : Math.max(0.15, Math.min(0.85, posRatio)) * L;
    const b = L - a;
    const n = 60;
    const pts: { x: number; v: number; m: number }[] = [];

    let rA = 0;
    let rB = 0;
    let mA = 0;
    let mMaxAbs = 1;
    let vMaxAbs = 1;

    if (beamType === 'ss') {
      rA = (loadP * b) / L;
      rB = (loadP * a) / L;
      for (let i = 0; i <= n; i++) {
        const x = (i / n) * L;
        const v = x < a ? rA : rA - loadP;
        const m = x <= a ? rA * x : rA * x - loadP * (x - a);
        pts.push({ x, v, m });
        mMaxAbs = Math.max(mMaxAbs, Math.abs(m));
        vMaxAbs = Math.max(vMaxAbs, Math.abs(v));
      }
    } else if (beamType === 'cantilever') {
      rA = loadP;
      mA = -loadP * a;
      for (let i = 0; i <= n; i++) {
        const x = (i / n) * L;
        const v = x < a ? loadP : 0;
        const m = x <= a ? -loadP * (a - x) : 0;
        pts.push({ x, v, m });
        mMaxAbs = Math.max(mMaxAbs, Math.abs(m));
        vMaxAbs = Math.max(vMaxAbs, Math.abs(v));
      }
    } else {
      // Fixed-fixed beam with point load at a
      mA = -(loadP * a * b * b) / (L * L);
      const mB = -(loadP * a * a * b) / (L * L);
      rA = (loadP * b * b * (3 * a + b)) / (L * L * L);
      rB = loadP - rA;
      void mB;
      for (let i = 0; i <= n; i++) {
        const x = (i / n) * L;
        const v = x < a ? rA : rA - loadP;
        const m = x <= a ? mA + rA * x : mA + rA * x - loadP * (x - a);
        pts.push({ x, v, m });
        mMaxAbs = Math.max(mMaxAbs, Math.abs(m));
        vMaxAbs = Math.max(vMaxAbs, Math.abs(v));
      }
    }
    return { pts, rA, rB, mA, a, mMaxAbs, vMaxAbs };
  }, [beamType, loadP, posRatio]);

  const W = 460;
  const xMap = (x: number) => 44 + (x / L) * (W - 68);
  const sfdY = (v: number) => 66 - (v / (data.vMaxAbs * 1.2)) * 44;
  const bmdY = (m: number) => 66 - (m / (data.mMaxAbs * 1.2)) * 44;

  const sfdPoly = [
    `${xMap(0)},66`,
    ...data.pts.map((p) => `${xMap(p.x).toFixed(1)},${sfdY(p.v).toFixed(1)}`),
    `${xMap(L)},66`,
  ].join(' ');
  const bmdPoly = [
    `${xMap(0)},66`,
    ...data.pts.map((p) => `${xMap(p.x).toFixed(1)},${bmdY(p.m).toFixed(1)}`),
    `${xMap(L)},66`,
  ].join(' ');

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">Shear Force & Bending Moment (L = 6 m)</h4>
          <p className="text-xs text-slate-500 font-mono">CE25301 → CE25401 → CE3502 · V = dM/dx</p>
        </div>
        <div className="flex items-center rounded-md bg-slate-100 p-0.5 border border-slate-200">
          {([
            ['ss', 'Simply Supp.'],
            ['cantilever', 'Cantilever'],
            ['fixed', 'Fixed'],
          ] as const).map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => setBeamType(k)}
              className={`rounded px-2 py-1 text-[11px] font-medium whitespace-nowrap ${
                beamType === k ? 'bg-white text-[#0369A1] shadow-xs' : 'text-slate-600'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* SFD SVG */}
      <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-2">
        <div className="mb-1 flex items-center justify-between px-1 text-[11px] font-mono text-slate-600 tnum">
          <span>Shear Force Diagram (kN)</span>
          <span>RA = {data.rA.toFixed(1)} kN · RB = {data.rB.toFixed(1)} kN</span>
        </div>
        <svg viewBox={`0 0 ${W} 130`} className="w-full h-auto">
          <line x1="44" y1="66" x2={W - 24} y2="66" stroke="#334155" strokeWidth="1.2" />
          <line x1={xMap(data.a)} y1="14" x2={xMap(data.a)} y2="118" stroke="#D97706" strokeDasharray="3 3" strokeWidth="1" />
          <polygon points={sfdPoly} fill="#0284C7" fillOpacity="0.18" stroke="#0284C7" strokeWidth="2" />
          <text x={xMap(data.a)} y="12" textAnchor="middle" fontSize="10" fill="#B45309" fontFamily="IBM Plex Mono">
            P={loadP} kN
          </text>
          <text x="10" y="70" fontSize="9" fill="#64748B" fontFamily="IBM Plex Mono">0 kN</text>
        </svg>
      </div>

      {/* BMD SVG */}
      <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-2">
        <div className="mb-1 flex items-center justify-between px-1 text-[11px] font-mono text-slate-600 tnum">
          <span>Bending Moment Diagram (kN·m)</span>
          <span>|Mmax| = {data.mMaxAbs.toFixed(1)} kN·m</span>
        </div>
        <svg viewBox={`0 0 ${W} 130`} className="w-full h-auto">
          <line x1="44" y1="66" x2={W - 24} y2="66" stroke="#334155" strokeWidth="1.2" />
          <polygon points={bmdPoly} fill="#DC2626" fillOpacity="0.16" stroke="#DC2626" strokeWidth="2" />
          <text x="8" y="70" fontSize="9" fill="#64748B" fontFamily="IBM Plex Mono">0</text>
          <text x="48" y="18" fontSize="9" fill="#059669" fontFamily="IBM Plex Mono">
            + Sagging
          </text>
          <text x="48" y="122" fontSize="9" fill="#DC2626" fontFamily="IBM Plex Mono">
            − Hogging
          </text>
        </svg>
      </div>

      {/* Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        <label className="flex flex-col gap-1 text-[11px] text-slate-700">
          <span className="flex justify-between">
            <span>Point Load P</span>
            <span className="font-mono font-semibold tnum">{loadP} kN</span>
          </span>
          <input type="range" min={10} max={120} value={loadP} onChange={(e) => setLoadP(Number(e.target.value))} className="eng-slider" />
        </label>
        <label className="flex flex-col gap-1 text-[11px] text-slate-700">
          <span className="flex justify-between">
            <span>Load Position a / L</span>
            <span className="font-mono font-semibold tnum">{posRatio.toFixed(2)}</span>
          </span>
          <input type="range" min={0.2} max={0.85} step={0.01} value={posRatio} onChange={(e) => setPosRatio(Number(e.target.value))} className="eng-slider" />
        </label>
      </div>
    </div>
  );
}

/* ────────────────────── 2. MOHR'S CIRCLE 2D ────────────────────── */
function Mohr2DGraph() {
  const [sx, setSx] = useState(80);
  const [sy, setSy] = useState(-30);
  const [txy, setTxy] = useState(40);
  const [theta, setTheta] = useState(25);

  const avg = (sx + sy) / 2;
  const R = Math.hypot((sx - sy) / 2, txy);
  const s1 = avg + R;
  const s2 = avg - R;
  const twoThetaP = (Math.atan2(2 * txy, sx - sy) * 180) / Math.PI;
  const rad = (theta * Math.PI) / 180;
  const sxp = avg + ((sx - sy) / 2) * Math.cos(2 * rad) + txy * Math.sin(2 * rad);
  const txyp = -((sx - sy) / 2) * Math.sin(2 * rad) + txy * Math.cos(2 * rad);

  const cx = 220;
  const cy = 122;
  const scale = 145 / Math.max(120, Math.abs(s1) + 25, Math.abs(s2) + 25, R + 25);
  const toX = (s: number) => cx + s * scale;
  const toY = (t: number) => cy - t * scale;

  return (
    <div className="space-y-3">
      <div>
        <h4 className="text-sm font-semibold text-slate-900">Mohr’s Circle & Principal Stress Plane</h4>
        <p className="text-xs text-slate-500 font-mono">CE25301 → CE25401 (von Mises / Tresca) → IS 800 Shear</p>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-2">
        <svg viewBox="0 0 440 244" className="w-full h-auto">
          <line x1="20" y1={cy} x2="420" y2={cy} stroke="#475569" strokeWidth="1.2" />
          <line x1={cx} y1="12" x2={cx} y2="232" stroke="#475569" strokeWidth="1.2" />
          <text x="412" y={cy - 6} fontSize="10" fill="#334155" fontFamily="IBM Plex Mono">σ</text>
          <text x={cx + 6} y="20" fontSize="10" fill="#334155" fontFamily="IBM Plex Mono">τ</text>

          {/* Circle */}
          <circle cx={toX(avg)} cy={cy} r={R * scale} fill="#0369A1" fillOpacity="0.08" stroke="#0369A1" strokeWidth="2.2" />
          {/* Initial diameter */}
          <line x1={toX(sx)} y1={toY(txy)} x2={toX(sy)} y2={toY(-txy)} stroke="#94A3B8" strokeDasharray="4 3" strokeWidth="1.4" />
          {/* Rotated diameter */}
          <line x1={toX(sxp)} y1={toY(txyp)} x2={toX(2 * avg - sxp)} y2={toY(-txyp)} stroke="#D97706" strokeWidth="2.2" />

          {/* Principal points */}
          <circle cx={toX(s1)} cy={cy} r="4.5" fill="#0284C7" />
          <circle cx={toX(s2)} cy={cy} r="4.5" fill="#DC2626" />
          <circle cx={toX(avg)} cy={cy} r="3" fill="#0F172A" />
          <circle cx={toX(sxp)} cy={toY(txyp)} r="4.5" fill="#D97706" />

          <text x={toX(s1) + 6} y={cy + 14} fontSize="9.5" fill="#0284C7" fontFamily="IBM Plex Mono">σ₁={s1.toFixed(0)}</text>
          <text x={toX(s2) - 42} y={cy + 14} fontSize="9.5" fill="#DC2626" fontFamily="IBM Plex Mono">σ₂={s2.toFixed(0)}</text>
          <text x={toX(sxp) + 6} y={toY(txyp) - 5} fontSize="9.5" fill="#B45309" fontFamily="IBM Plex Mono">
            ({sxp.toFixed(0)}, {txyp.toFixed(0)})
          </text>
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md bg-slate-50 px-3 py-2 text-[11px] font-mono text-slate-700 tnum border border-slate-200">
        <span>σavg = <strong>{avg.toFixed(1)}</strong> MPa</span>
        <span>τmax (R) = <strong>{R.toFixed(1)}</strong> MPa</span>
        <span>2θp = <strong>{twoThetaP.toFixed(1)}°</strong></span>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        {[
          { label: 'σx', unit: 'MPa', val: sx, set: setSx, min: -100, max: 120 },
          { label: 'σy', unit: 'MPa', val: sy, set: setSy, min: -100, max: 120 },
          { label: 'τxy', unit: 'MPa', val: txy, set: setTxy, min: -80, max: 80 },
          { label: 'Rotation θ', unit: '°', val: theta, set: setTheta, min: 0, max: 180 },
        ].map((ctrl) => (
          <label key={ctrl.label} className="flex flex-col gap-1 text-[11px] text-slate-700">
            <span className="flex justify-between">
              <span>{ctrl.label}</span>
              <span className="font-mono font-semibold tnum">{ctrl.val} {ctrl.unit}</span>
            </span>
            <input type="range" min={ctrl.min} max={ctrl.max} value={ctrl.val} onChange={(e) => ctrl.set(Number(e.target.value))} className="eng-slider" />
          </label>
        ))}
      </div>
    </div>
  );
}

/* ────────────────────── 3. COLUMN BUCKLING CURVES ────────────────────── */
function BucklingCurvesGraph() {
  const [K, setK] = useState(1.0);
  const [fy, setFy] = useState(250); // MPa
  const [slender, setSlender] = useState(95);
  const E = 200000; // MPa
  const maxLam = 220;

  const euler = (lam: number) => Math.min(fy * 1.15, (Math.PI * Math.PI * E) / Math.max(1, (K * lam) ** 2));
  const rankine = (lam: number) => fy / (1 + (fy / (Math.PI * Math.PI * E)) * (K * lam) ** 2);

  const toX = (lam: number) => 48 + (lam / maxLam) * 372;
  const toY = (sig: number) => 205 - (Math.min(sig, 420) / 420) * 180;

  const eulerPts = Array.from({ length: 55 }, (_, i) => {
    const l = 15 + (i / 54) * (maxLam - 15);
    return `${toX(l).toFixed(1)},${toY(euler(l)).toFixed(1)}`;
  }).join(' ');
  const rankPts = Array.from({ length: 55 }, (_, i) => {
    const l = 15 + (i / 54) * (maxLam - 15);
    return `${toX(l).toFixed(1)},${toY(rankine(l)).toFixed(1)}`;
  }).join(' ');

  const curE = euler(slender);
  const curR = rankine(slender);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">Euler vs Rankine-Gordon Buckling Curves</h4>
          <p className="text-xs text-slate-500 font-mono">CE25401 → CE25404 (IS 456) & CE3601 (IS 800 fcd)</p>
        </div>
        <div className="flex items-center rounded-md bg-slate-100 p-0.5 border border-slate-200">
          {[
            [0.5, 'Fix-Fix (0.5)'],
            [0.7, 'Fix-Pin (0.7)'],
            [1.0, 'Pin-Pin (1.0)'],
          ].map(([val, lbl]) => (
            <button
              key={lbl}
              type="button"
              onClick={() => setK(val as number)}
              className={`rounded px-2 py-1 text-[10px] font-medium whitespace-nowrap ${
                K === val ? 'bg-white text-[#0369A1] shadow-xs' : 'text-slate-600'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-2">
        <svg viewBox="0 0 440 232" className="w-full h-auto">
          <line x1="48" y1="205" x2="420" y2="205" stroke="#334155" strokeWidth="1.2" />
          <line x1="48" y1="20" x2="48" y2="205" stroke="#334155" strokeWidth="1.2" />
          {/* Yield cutoff */}
          <line x1="48" y1={toY(fy)} x2="420" y2={toY(fy)} stroke="#D97706" strokeDasharray="5 4" strokeWidth="1.3" />
          <text x="355" y={toY(fy) - 5} fontSize="9.5" fill="#B45309" fontFamily="IBM Plex Mono">fy = {fy} MPa</text>

          <polyline points={eulerPts} fill="none" stroke="#0284C7" strokeWidth="2.2" />
          <polyline points={rankPts} fill="none" stroke="#DC2626" strokeWidth="2.2" />

          {/* Current slenderness marker */}
          <line x1={toX(slender)} y1="24" x2={toX(slender)} y2="205" stroke="#059669" strokeDasharray="3 3" strokeWidth="1.2" />
          <circle cx={toX(slender)} cy={toY(curR)} r="4.5" fill="#DC2626" />
          <circle cx={toX(slender)} cy={toY(curE)} r="4.5" fill="#0284C7" />

          <text x="234" y="224" textAnchor="middle" fontSize="10" fill="#475569" fontFamily="IBM Plex Mono">Slenderness Ratio λ = L / r</text>
          <text x="16" y="114" transform="rotate(-90 16 114)" textAnchor="middle" fontSize="10" fill="#475569" fontFamily="IBM Plex Mono">Critical Stress σcr (MPa)</text>
          <text x="295" y="42" fontSize="9.5" fill="#0284C7" fontFamily="IBM Plex Mono">— Euler (Elastic)</text>
          <text x="295" y="56" fontSize="9.5" fill="#DC2626" fontFamily="IBM Plex Mono">— Rankine-Gordon</text>
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md bg-slate-50 px-3 py-2 text-[11px] font-mono text-slate-700 tnum border border-slate-200">
        <span>KL/r = <strong>{(K * slender).toFixed(0)}</strong></span>
        <span>Euler σe = <strong>{Math.min(fy * 1.15, (Math.PI ** 2 * E) / (K * slender) ** 2).toFixed(0)}</strong> MPa</span>
        <span>Rankine σr = <strong>{curR.toFixed(0)}</strong> MPa</span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-col gap-1 text-[11px] text-slate-700">
          <span className="flex justify-between"><span>Slenderness λ = L/r</span><span className="font-mono font-semibold tnum">{slender}</span></span>
          <input type="range" min={25} max={210} value={slender} onChange={(e) => setSlender(Number(e.target.value))} className="eng-slider" />
        </label>
        <label className="flex flex-col gap-1 text-[11px] text-slate-700">
          <span className="flex justify-between"><span>Yield Strength fy</span><span className="font-mono font-semibold tnum">{fy} MPa</span></span>
          <input type="range" min={250} max={410} step={10} value={fy} onChange={(e) => setFy(Number(e.target.value))} className="eng-slider" />
        </label>
      </div>
    </div>
  );
}

/* ────────────────────── 4. STIFFNESS MATRIX & MDM HEATMAP ────────────────────── */
function StiffnessHeatmapGraph() {
  const [l1, setL1] = useState(4.0);
  const [l2, setL2] = useState(6.0);
  const EI = 10000; // kN·m² normalized

  // 2-span continuous beam stiffness terms at joints A, B, C (rotation θB free + shear)
  const k1 = (4 * EI) / l1;
  const k2 = (4 * EI) / l2;
  const dfBA = k1 / (k1 + k2);
  const dfBC = k2 / (k1 + k2);

  // 4×4 beam element stiffness matrix [K] for span L1 (v1, θ1, v2, θ2)
  const c = EI / Math.pow(l1, 3);
  const mat = [
    [12 * c, 6 * l1 * c, -12 * c, 6 * l1 * c],
    [6 * l1 * c, 4 * l1 * l1 * c, -6 * l1 * c, 2 * l1 * l1 * c],
    [-12 * c, -6 * l1 * c, 12 * c, -6 * l1 * c],
    [6 * l1 * c, 2 * l1 * l1 * c, -6 * l1 * c, 4 * l1 * l1 * c],
  ];
  const maxVal = Math.max(...mat.flat().map((v) => Math.abs(v)));
  const labels = ['v₁', 'θ₁', 'v₂', 'θ₂'];

  const cellBg = (v: number) => {
    const norm = Math.abs(v) / maxVal;
    return v >= 0
      ? `rgba(3, 105, 161, ${0.12 + norm * 0.72})`
      : `rgba(220, 38, 38, ${0.12 + norm * 0.68})`;
  };

  return (
    <div className="space-y-3">
      <div>
        <h4 className="text-sm font-semibold text-slate-900">Stiffness Matrix [K] Heatmap & MDM Factors</h4>
        <p className="text-xs text-slate-500 font-mono">CE3502 · k = 4EI/L · Carry-Over COF = 0.5</p>
      </div>

      {/* 4x4 Heatmap */}
      <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">
        <div className="mb-2 flex items-center justify-between text-[11px] font-mono text-slate-600">
          <span>Element [K] for Span L₁ = {l1.toFixed(1)} m (EI = 10⁴ kN·m²)</span>
          <span className="text-[10px]">Blue (+) · Red (−)</span>
        </div>
        <div className="grid grid-cols-5 gap-1 font-mono text-[11px] tnum">
          <div />
          {labels.map((lb) => (
            <div key={lb} className="text-center font-semibold text-slate-600 py-0.5">{lb}</div>
          ))}
          {mat.map((row, r) => (
            <Fragment key={`row-${r}`}>
              <div className="flex items-center justify-end pr-2 font-semibold text-slate-600">
                {labels[r]}
              </div>
              {row.map((val, col) => {
                const dark = Math.abs(val) / maxVal > 0.52;
                return (
                  <div
                    key={`${r}-${col}`}
                    className={`rounded px-1.5 py-2.5 text-center font-medium transition-colors ${
                      dark ? 'text-white' : 'text-slate-900'
                    }`}
                    style={{ backgroundColor: cellBg(val) }}
                  >
                    {val.toFixed(0)}
                  </div>
                );
              })}
            </Fragment>
          ))}
        </div>
      </div>

      {/* Hardy Cross Distribution Factors */}
      <div className="rounded-lg border border-slate-200 bg-white p-2.5">
        <div className="mb-1.5 text-[11px] font-semibold text-slate-700">Joint B Moment Distribution Factors</div>
        <div className="flex h-6 w-full overflow-hidden rounded border border-slate-200 font-mono text-[11px] tnum">
          <div
            className="flex items-center justify-center bg-[#0369A1] text-white font-medium"
            style={{ width: `${dfBA * 100}%` }}
          >
            DF(BA) = {dfBA.toFixed(2)}
          </div>
          <div
            className="flex items-center justify-center bg-[#0E7490] text-white font-medium"
            style={{ width: `${dfBC * 100}%` }}
          >
            DF(BC) = {dfBC.toFixed(2)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-col gap-1 text-[11px] text-slate-700">
          <span className="flex justify-between"><span>Span L₁</span><span className="font-mono font-semibold tnum">{l1.toFixed(1)} m</span></span>
          <input type="range" min={2.5} max={8} step={0.5} value={l1} onChange={(e) => setL1(Number(e.target.value))} className="eng-slider" />
        </label>
        <label className="flex flex-col gap-1 text-[11px] text-slate-700">
          <span className="flex justify-between"><span>Span L₂</span><span className="font-mono font-semibold tnum">{l2.toFixed(1)} m</span></span>
          <input type="range" min={2.5} max={8} step={0.5} value={l2} onChange={(e) => setL2(Number(e.target.value))} className="eng-slider" />
        </label>
      </div>
    </div>
  );
}

/* ────────────────────── 5. INFLUENCE LINES (IL) ────────────────────── */
function InfluenceLinesGraph() {
  const [kind, setKind] = useState<'ra' | 'vx' | 'mx' | 'mb'>('mx');
  const [loadX, setLoadX] = useState(0.4); // x/L
  const secX = 0.4; // section C at 0.4L
  const L = 10;

  const evalIL = (u: number) => {
    if (kind === 'ra') return 1 - u;
    if (kind === 'vx') return u < secX ? -u : 1 - u;
    if (kind === 'mx') return u <= secX ? u * (1 - secX) * L : secX * (1 - u) * L;
    // Qualitative Müller-Breslau continuous beam (propped cantilever reaction at B)
    return 0.5 * (3 * u - u * u * u);
  };

  const W = 440;
  const xMap = (u: number) => 40 + u * (W - 64);
  const scaleY = kind === 'mx' ? 28 : 70;
  const baseY = 128;

  const pts: string[] = [`${xMap(0)},${baseY}`];
  for (let i = 0; i <= 80; i++) {
    const u = i / 80;
    pts.push(`${xMap(u).toFixed(1)},${(baseY - evalIL(u) * scaleY).toFixed(1)}`);
  }
  pts.push(`${xMap(1)},${baseY}`);
  const curVal = evalIL(loadX);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">Influence Lines (Unit Moving Load)</h4>
          <p className="text-xs text-slate-500 font-mono">CE3602 → CE3601 Gantry Girders & Bridges</p>
        </div>
        <div className="flex items-center rounded-md bg-slate-100 p-0.5 border border-slate-200">
          {([
            ['ra', 'IL(RA)'],
            ['vx', 'IL(VC)'],
            ['mx', 'IL(MC)'],
            ['mb', 'Müller-Breslau'],
          ] as const).map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`rounded px-2 py-1 text-[10px] font-medium whitespace-nowrap ${
                kind === k ? 'bg-white text-[#0369A1] shadow-xs' : 'text-slate-600'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-2">
        <svg viewBox={`0 0 ${W} 195`} className="w-full h-auto">
          <line x1="40" y1={baseY} x2={W - 24} y2={baseY} stroke="#334155" strokeWidth="1.4" />
          <polygon points={pts.join(' ')} fill="#4338CA" fillOpacity="0.18" stroke="#4338CA" strokeWidth="2.2" />

          {/* Moving unit load indicator */}
          <line x1={xMap(loadX)} y1="18" x2={xMap(loadX)} y2={baseY - curVal * scaleY} stroke="#D97706" strokeWidth="1.8" strokeDasharray="3 2" />
          <circle cx={xMap(loadX)} cy={baseY - curVal * scaleY} r="5" fill="#D97706" />
          <text x={xMap(loadX)} y="14" textAnchor="middle" fontSize="10" fill="#B45309" fontFamily="IBM Plex Mono">
            1 kN at {(loadX * L).toFixed(1)} m
          </text>

          <text x="40" y="182" fontSize="9.5" fill="#475569" fontFamily="IBM Plex Mono">Support A (0)</text>
          <text x={W - 76} y="182" fontSize="9.5" fill="#475569" fontFamily="IBM Plex Mono">Support B (10m)</text>
        </svg>
      </div>

      <div className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2 text-[11px] font-mono text-slate-700 tnum border border-slate-200">
        <span>Load Position x = <strong>{(loadX * L).toFixed(1)} m</strong></span>
        <span>
          Ordinate η = <strong>{curVal.toFixed(2)}</strong> {kind === 'mx' ? 'm' : ''}
        </span>
      </div>

      <label className="flex flex-col gap-1 text-[11px] text-slate-700">
        <span className="flex justify-between">
          <span>Move Unit Load Across Span (x / L)</span>
          <span className="font-mono font-semibold tnum">{loadX.toFixed(2)}</span>
        </span>
        <input type="range" min={0} max={1} step={0.01} value={loadX} onChange={(e) => setLoadX(Number(e.target.value))} className="eng-slider" />
      </label>
    </div>
  );
}

/* ────────────────────── 6. IS 456 RC STRESS BLOCK vs IS 800 PLASTIC HINGE ────────────────────── */
function RcVsSteelGraph() {
  const [xuRatio, setXuRatio] = useState(0.42); // IS 456 xu/d
  const [yieldPct, setYieldPct] = useState(85); // % toward full plastic hinge

  return (
    <div className="space-y-3">
      <div>
        <h4 className="text-sm font-semibold text-slate-900">IS 456 Concrete Block vs IS 800 Steel Plastic Profile</h4>
        <p className="text-xs text-slate-500 font-mono">CE25404 (Cracked LSM) vs CE3601 (Mp = fy · Zp)</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* IS 456 Parabolic-Rectangular Block */}
        <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-2.5">
          <div className="mb-1 text-[11px] font-semibold text-emerald-800">IS 456 RC Section (M25 / Fe415)</div>
          <svg viewBox="0 0 210 175" className="w-full h-auto">
            {/* Beam cross section outline */}
            <rect x="20" y="18" width="52" height="136" fill="#E2E8F0" stroke="#475569" strokeWidth="1.4" />
            {/* Compression zone */}
            <rect x="20" y="18" width="52" height={136 * xuRatio} fill="#DC2626" fillOpacity="0.28" />
            {/* Neutral axis */}
            <line x1="12" y1={18 + 136 * xuRatio} x2="195" y2={18 + 136 * xuRatio} stroke="#059669" strokeDasharray="4 3" strokeWidth="1.3" />
            {/* Rebar circles */}
            <circle cx="32" cy="140" r="4.5" fill="#0284C7" />
            <circle cx="46" cy="140" r="4.5" fill="#0284C7" />
            <circle cx="60" cy="140" r="4.5" fill="#0284C7" />

            {/* IS 456 parabolic-rectangular stress block */}
            <path
              d={`M 105 18 L 165 18 L 165 ${18 + 136 * xuRatio * 0.43} Q 160 ${18 + 136 * xuRatio * 0.85} 105 ${18 + 136 * xuRatio} Z`}
              fill="#DC2626"
              fillOpacity="0.22"
              stroke="#DC2626"
              strokeWidth="1.8"
            />
            <text x="110" y="13" fontSize="9" fill="#B91C1C" fontFamily="IBM Plex Mono">0.446 fck</text>
            <text x="108" y={18 + 136 * xuRatio - 4} fontSize="8.5" fill="#047857" fontFamily="IBM Plex Mono">xu={xuRatio.toFixed(2)}d</text>
            {/* Tension arrow */}
            <line x1="105" y1="140" x2="176" y2="140" stroke="#0284C7" strokeWidth="2.4" />
            <polygon points="182,140 174,135 174,145" fill="#0284C7" />
            <text x="108" y="156" fontSize="9" fill="#0369A1" fontFamily="IBM Plex Mono">Tu = 0.87 fy Ast</text>
          </svg>
        </div>

        {/* IS 800 Steel Plastic Stress Profile */}
        <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-2.5">
          <div className="mb-1 text-[11px] font-semibold text-amber-800">IS 800 Steel I-Beam Yielding</div>
          <svg viewBox="0 0 210 175" className="w-full h-auto">
            {/* I-section */}
            <path
              d="M 22 18 H 72 V 32 H 53 V 140 H 72 V 154 H 22 V 140 H 41 V 32 H 22 Z"
              fill="#CBD5E1"
              stroke="#334155"
              strokeWidth="1.3"
            />
            <line x1="14" y1="86" x2="195" y2="86" stroke="#059669" strokeDasharray="4 3" strokeWidth="1.2" />

            {/* Stress block transitioning from triangular (elastic) to rectangular (plastic) */}
            {(() => {
              const core = Math.max(0.02, 1 - yieldPct / 100) * 68;
              const pathD = `M 145 18 L 145 ${86 - core} L 190 86 L 145 ${86 + core} L 145 154`;
              void pathD;
              return (
                <>
                  <polygon
                    points={`145,18 190,18 190,${86 - core} 145,86`}
                    fill="#DC2626"
                    fillOpacity="0.22"
                    stroke="#DC2626"
                    strokeWidth="1.8"
                  />
                  <polygon
                    points={`145,86 100,${86 + core} 100,154 145,154`}
                    fill="#0284C7"
                    fillOpacity="0.22"
                    stroke="#0284C7"
                    strokeWidth="1.8"
                  />
                </>
              );
            })()}
            <text x="160" y="13" fontSize="9" fill="#B91C1C" fontFamily="IBM Plex Mono">+fy (C)</text>
            <text x="102" y="167" fontSize="9" fill="#0369A1" fontFamily="IBM Plex Mono">−fy (T)</text>
          </svg>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-col gap-1 text-[11px] text-slate-700">
          <span className="flex justify-between"><span>RC xu / d</span><span className="font-mono font-semibold tnum">{xuRatio.toFixed(2)}</span></span>
          <input type="range" min={0.18} max={0.56} step={0.01} value={xuRatio} onChange={(e) => setXuRatio(Number(e.target.value))} className="eng-slider" />
        </label>
        <label className="flex flex-col gap-1 text-[11px] text-slate-700">
          <span className="flex justify-between"><span>Steel Plasticity</span><span className="font-mono font-semibold tnum">{yieldPct}%</span></span>
          <input type="range" min={0} max={100} value={yieldPct} onChange={(e) => setYieldPct(Number(e.target.value))} className="eng-slider" />
        </label>
      </div>
    </div>
  );
}
