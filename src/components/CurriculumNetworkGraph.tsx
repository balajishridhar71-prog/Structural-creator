import { useMemo, useRef, useState } from 'react';
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import {
  COURSES,
  CURRICULUM_LINKS,
  LEARNING_PATHS,
  STAGE_COLUMNS,
  type CourseCode,
  type CurriculumLink,
  type LearningPathId,
} from '../data/curriculum';

interface CurriculumNetworkGraphProps {
  selectedCourse: CourseCode;
  activePath: LearningPathId;
  onSelectCourse: (code: CourseCode) => void;
  onSelectLink: (link: CurriculumLink) => void;
}

interface ProjectedNode {
  code: CourseCode;
  px: number;
  py: number;
  scale: number;
  depth: number;
}

const NODE_PALETTE: Record<CourseCode, { bg: string; glow: string; dark: string }> = {
  CE25301: { bg: '#2563EB', glow: '#60A5FA', dark: '#1E3A8A' },
  CE25401: { bg: '#0D9488', glow: '#2DD4BF', dark: '#115E59' },
  CE3502: { bg: '#DB2777', glow: '#F472B6', dark: '#9D174D' },
  CE3602: { bg: '#9333EA', glow: '#C084FC', dark: '#6B21A8' },
  CE25404: { bg: '#059669', glow: '#34D399', dark: '#065F46' },
  CE3601: { bg: '#EA580C', glow: '#FB923C', dark: '#9A3412' },
};

const STAGE_COLORS = ['#2563EB', '#0D9488', '#DB2777', '#059669'];

export default function CurriculumNetworkGraph({
  selectedCourse,
  activePath,
  onSelectCourse,
  onSelectLink,
}: CurriculumNetworkGraphProps) {
  const [rotY, setRotY] = useState(-10);
  const [rotX, setRotX] = useState(14);
  const [zoom, setZoom] = useState(1);
  const [hoveredLink, setHoveredLink] = useState<CurriculumLink | null>(null);
  const [hoveredNode, setHoveredNode] = useState<CourseCode | null>(null);

  const dragRef = useRef<{ active: boolean; x: number; y: number; rX: number; rY: number }>({
    active: false,
    x: 0,
    y: 0,
    rX: 0,
    rY: 0,
  });

  const activePathSpec = useMemo(
    () => (activePath === 'all' ? null : LEARNING_PATHS.find((p) => p.id === activePath) ?? null),
    [activePath],
  );

  const { projected, stagePlanes } = useMemo(() => {
    const W = 900;
    const H = 560;
    const ry = (rotY * Math.PI) / 180;
    const rx = (rotX * Math.PI) / 180;
    const cosY = Math.cos(ry);
    const sinY = Math.sin(ry);
    const cosX = Math.cos(rx);
    const sinX = Math.sin(rx);
    const fov = 980;

    const project = (wx: number, wy: number, wz: number) => {
      const x1 = wx * cosY + wz * sinY;
      const z1 = -wx * sinY + wz * cosY;
      const y2 = wy * cosX - z1 * sinX;
      const z2 = wy * sinX + z1 * cosX;
      const s = (fov / (fov + z2 + 240)) * zoom;
      return {
        px: W / 2 + x1 * s,
        py: H / 2 + y2 * s + 12,
        scale: s,
        depth: z2,
      };
    };

    const nodes: ProjectedNode[] = COURSES.map((c) => {
      const wx = (c.position.x - 0.5) * 760;
      const wy = (c.position.y - 0.5) * 380;
      const wz = c.position.z * 165;
      return { code: c.code, ...project(wx, wy, wz) };
    });

    const stageXs = [0.12, 0.36, 0.62, 0.88];
    const planes = STAGE_COLUMNS.map((st, idx) => {
      const wx = (stageXs[idx] - 0.5) * 760;
      return {
        ...st,
        pts: [
          project(wx - 78, -212, -45),
          project(wx + 78, -212, -45),
          project(wx + 78, 200, 45),
          project(wx - 78, 200, 45),
        ],
        labelPos: project(wx, -232, 0),
      };
    });

    return { projected: nodes, stagePlanes: planes };
  }, [rotX, rotY, zoom]);

  const projMap = useMemo(() => {
    const m: Record<string, ProjectedNode> = {};
    projected.forEach((p) => {
      m[p.code] = p;
    });
    return m;
  }, [projected]);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest('g[data-interactive="true"]')) return;
    dragRef.current = { active: true, x: e.clientX, y: e.clientY, rX: rotX, rY: rotY };
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setRotY(Math.max(-34, Math.min(34, dragRef.current.rY + dx * 0.14)));
    setRotX(Math.max(-8, Math.min(30, dragRef.current.rX - dy * 0.12)));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const isCourseInPath = (code: CourseCode) =>
    activePath === 'all' || (activePathSpec?.sequence.includes(code) ?? false);

  const isLinkInPath = (link: CurriculumLink) =>
    activePath === 'all' || link.pathIds.includes(activePath);

  const linkColor = (link: CurriculumLink) => {
    if (activePathSpec && link.pathIds.includes(activePathSpec.id)) return activePathSpec.color;
    return NODE_PALETTE[link.to].glow;
  };

  const sortedNodes = [...projected].sort((a, b) => b.depth - a.depth);

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden observatory-grid">
      {/* Observatory Floating Controls */}
      <div className="absolute left-3 top-3 z-10 flex items-center gap-1.5 rounded-lg border border-sky-400/40 bg-[#0F172A]/90 px-2.5 py-1.5 text-[11px] text-sky-100 shadow-lg">
        <span className="font-semibold text-white">Drag to orbit 3D map</span>
        <span aria-hidden="true" className="text-slate-600">|</span>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.75, z - 0.12))}
          className="rounded p-1 text-sky-200 hover:bg-white/10 hover:text-white"
          title="Zoom out"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(1.28, z + 0.12))}
          className="rounded p-1 text-sky-200 hover:bg-white/10 hover:text-white"
          title="Zoom in"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            setRotX(14);
            setRotY(-10);
            setZoom(1);
          }}
          className="rounded p-1 text-sky-200 hover:bg-white/10 hover:text-white"
          title="Reset perspective"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Hover Connection Popover */}
      {hoveredLink && (
        <div
          className="pointer-events-none absolute right-3 top-3 z-20 max-w-[300px] rounded-xl border-2 bg-[#0F172A]/95 px-3.5 py-2.5 shadow-xl"
          style={{ borderColor: linkColor(hoveredLink) }}
        >
          <div className="font-mono text-[10.5px] font-bold" style={{ color: linkColor(hoveredLink) }}>
            {hoveredLink.from} ➔ {hoveredLink.to}
          </div>
          <div className="mt-0.5 text-xs font-bold text-white">{hoveredLink.label}</div>
          <p className="mt-1 text-[11px] leading-snug text-slate-300">{hoveredLink.mechanism}</p>
        </div>
      )}

      {/* Main Illuminated SVG Observatory */}
      <svg
        viewBox="0 0 900 560"
        className="h-full w-full select-none cursor-grab active:cursor-grabbing"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <defs>
          <filter id="neonBloom" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="nodeHalo" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Illuminated Semester Stage Columns */}
        {stagePlanes.map((st, sIdx) => {
          const zoneCol = STAGE_COLORS[sIdx];
          return (
            <g key={st.index}>
              <polygon
                points={st.pts.map((p) => `${p.px.toFixed(1)},${p.py.toFixed(1)}`).join(' ')}
                fill={zoneCol}
                fillOpacity="0.08"
                stroke={zoneCol}
                strokeOpacity="0.55"
                strokeWidth="1.5"
                strokeDasharray="6 4"
              />
              <text
                x={st.labelPos.px}
                y={st.labelPos.py - 10}
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill={zoneCol}
                fontFamily="IBM Plex Mono"
              >
                {st.sem}
              </text>
              <text
                x={st.labelPos.px}
                y={st.labelPos.py + 6}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="500"
                fill="#CBD5E1"
                fontFamily="Plus Jakarta Sans"
              >
                {st.label}
              </text>
            </g>
          );
        })}

        {/* Glowing Energy Conduits with Racing Force Particles */}
        {CURRICULUM_LINKS.map((link, lIdx) => {
          const p1 = projMap[link.from];
          const p2 = projMap[link.to];
          if (!p1 || !p2) return null;
          const active = isLinkInPath(link);
          const connectedToSelected =
            link.from === selectedCourse || link.to === selectedCourse;
          const highlight = activePath === 'all' ? connectedToSelected : active;
          const col = linkColor(link);

          const dx = p2.px - p1.px;
          const c1x = p1.px + dx * 0.45;
          const c2x = p2.px - dx * 0.45;
          const pathD = `M ${p1.px.toFixed(1)} ${p1.py.toFixed(1)} C ${c1x.toFixed(1)} ${p1.py.toFixed(1)}, ${c2x.toFixed(1)} ${p2.py.toFixed(1)}, ${p2.px.toFixed(1)} ${p2.py.toFixed(1)}`;
          const dur = `${(2.2 + (lIdx % 4) * 0.45).toFixed(2)}s`;

          return (
            <g
              key={link.id}
              data-interactive="true"
              className="cursor-pointer"
              onMouseEnter={() => setHoveredLink(link)}
              onMouseLeave={() => setHoveredLink(null)}
              onClick={() => onSelectLink(link)}
            >
              <path d={pathD} fill="none" stroke="transparent" strokeWidth="18" />
              {highlight && (
                <path
                  d={pathD}
                  fill="none"
                  stroke={col}
                  strokeOpacity="0.45"
                  strokeWidth="8"
                  filter="url(#neonBloom)"
                />
              )}
              <path
                d={pathD}
                fill="none"
                stroke={col}
                strokeOpacity={active ? (highlight ? 0.96 : 0.48) : 0.14}
                strokeWidth={highlight ? 2.8 : 1.5}
              />
              {highlight && (
                <>
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeOpacity="0.85"
                    strokeWidth="1.6"
                    strokeDasharray="6 20"
                    className="flow-dash"
                  />
                  {/* Traveling luminous force sphere */}
                  <circle r="4.5" fill="#FFFFFF" filter="url(#neonBloom)">
                    <animateMotion dur={dur} repeatCount="indefinite" path={pathD} />
                  </circle>
                </>
              )}
            </g>
          );
        })}

        {/* Beveled Illuminated Course Monoliths */}
        {sortedNodes.map((n) => {
          const course = COURSES.find((c) => c.code === n.code)!;
          const pal = NODE_PALETTE[course.code];
          const inPath = isCourseInPath(course.code);
          const isSelected = selectedCourse === course.code;
          const isHover = hoveredNode === course.code;
          const lift = isSelected || isHover ? 4 * n.scale : 0;
          const nodeW = 154 * n.scale;
          const nodeH = 86 * n.scale;
          const x = n.px - nodeW / 2;
          const y = n.py - nodeH / 2 - lift;

          return (
            <g
              key={course.code}
              data-interactive="true"
              className="cursor-pointer transition-opacity"
              opacity={inPath ? 1 : 0.3}
              onMouseEnter={() => setHoveredNode(course.code)}
              onMouseLeave={() => setHoveredNode(null)}
              onClick={() => onSelectCourse(course.code)}
            >
              {/* Luminous aura behind selected/hovered monolith */}
              {(isSelected || isHover) && (
                <rect
                  x={x - 3}
                  y={y - 3}
                  width={nodeW + 6}
                  height={nodeH + 6}
                  rx={12 * n.scale}
                  fill={pal.bg}
                  fillOpacity="0.48"
                  filter="url(#nodeHalo)"
                />
              )}
              {/* Solid 3D Extruded Bottom Rim */}
              <rect
                x={x}
                y={y + 6 * n.scale}
                width={nodeW}
                height={nodeH}
                rx={11 * n.scale}
                fill={pal.dark}
              />
              {/* Main Vivid Saturated Card Body */}
              <rect
                x={x}
                y={y}
                width={nodeW}
                height={nodeH}
                rx={11 * n.scale}
                fill={pal.bg}
                stroke={isSelected ? '#FFFFFF' : '#0F172A'}
                strokeWidth={isSelected ? 2.6 : 1.6}
              />
              {/* Crisp white lower content shelf */}
              <rect
                x={x + 4 * n.scale}
                y={y + 30 * n.scale}
                width={nodeW - 8 * n.scale}
                height={nodeH - 34 * n.scale}
                rx={7 * n.scale}
                fill="#FFFFFF"
                fillOpacity="0.96"
              />
              {/* Course Code on top saturated band */}
              <text
                x={x + 12 * n.scale}
                y={y + 20 * n.scale}
                fontSize={12.5 * n.scale}
                fontWeight="700"
                fill="#FFFFFF"
                fontFamily="IBM Plex Mono"
              >
                {course.code}
              </text>
              {course.codeStandard && (
                <text
                  x={x + nodeW - 10 * n.scale}
                  y={y + 19.5 * n.scale}
                  textAnchor="end"
                  fontSize={8.5 * n.scale}
                  fontWeight="700"
                  fill="#FEF08A"
                  fontFamily="IBM Plex Mono"
                >
                  {course.codeStandard.replace(':2000', '').replace(':2007', '')}
                </text>
              )}
              {/* Bold Title */}
              <text
                x={x + 12 * n.scale}
                y={y + 52 * n.scale}
                fontSize={13 * n.scale}
                fontWeight="700"
                fill="#0F172A"
                fontFamily="Bricolage Grotesque"
              >
                {course.shortTitle}
              </text>
              {/* Crisp Mono Info */}
              <text
                x={x + 12 * n.scale}
                y={y + 70 * n.scale}
                fontSize={9.6 * n.scale}
                fontWeight="600"
                fill={pal.dark}
                fontFamily="IBM Plex Mono"
              >
                {course.ltpc} · {course.models.length} 3D Views
              </text>
            </g>
          );
        })}
      </svg>

      {/* Bottom Formula Ribbon */}
      <div className="border-t border-sky-400/30 bg-[#0F172A]/95 px-4 py-2 text-xs text-slate-200">
        {activePathSpec ? (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-bold text-white">{activePathSpec.title}:</span>
            <span className="font-mono text-[11px] font-semibold" style={{ color: '#FDE047' }}>
              {activePathSpec.formulaChain.join('  ➔  ')}
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="text-slate-300">
              Click any monolith or hover an energy link to trace how mechanics become design codes.
            </span>
            <div className="flex items-center gap-3 font-mono font-bold">
              <span className="inline-flex items-center gap-1.5 text-[#38BDF8]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#00A6FB]" /> Beams
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#E879F9]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#D946EF]" /> Trusses/Bridges
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#34D399]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" /> Stress/Failure
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#FB923C]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF6B1A]" /> Columns
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
