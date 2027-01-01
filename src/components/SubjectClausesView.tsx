import { useMemo, useRef, useState } from 'react';
import {
  Search,
  Box,
  LineChart,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  X,
} from 'lucide-react';
import { SUBJECT_SPLITUPS } from '../data/subjectFormulaClauses';
import type { CourseCode, Graph2DId, Model3DId } from '../data/curriculum';

interface SubjectClausesViewProps {
  initialCourse: CourseCode;
  onOpen3D: (course: CourseCode, model: Model3DId) => void;
  onOpen2D: (course: CourseCode, graph: Graph2DId) => void;
  onOpenScenarios: () => void;
  onBack: () => void;
}

interface SubjectTheme {
  primary: string;
  gradient: string;
  bannerGradient: string;
  softBg: string;
  formulaBg: string;
  clauseBg: string;
  clauseHeading: string;
  clauseDivider: string;
  darkText: string;
}

const SUBJECT_THEMES: Record<CourseCode, SubjectTheme> = {
  CE25301: {
    primary: '#2563EB',
    gradient: 'linear-gradient(125deg, #2563EB 0%, #06B6D4 100%)',
    bannerGradient: 'linear-gradient(125deg, #1E3A8A 0%, #2563EB 55%, #06B6D4 100%)',
    softBg: '#EFF6FF',
    formulaBg: '#DBEAFE',
    clauseBg: '#ECFEFF',
    clauseHeading: '#0E7490',
    clauseDivider: 'rgba(14, 116, 144, 0.2)',
    darkText: '#1E3A8A',
  },
  CE25401: {
    primary: '#0D9488',
    gradient: 'linear-gradient(125deg, #0D9488 0%, #10B981 100%)',
    bannerGradient: 'linear-gradient(125deg, #134E4A 0%, #0D9488 58%, #10B981 100%)',
    softBg: '#F0FDFA',
    formulaBg: '#CCFBF1',
    clauseBg: '#FEFCE8',
    clauseHeading: '#A16207',
    clauseDivider: 'rgba(161, 98, 7, 0.2)',
    darkText: '#115E59',
  },
  CE3502: {
    primary: '#DB2777',
    gradient: 'linear-gradient(125deg, #DB2777 0%, #F43F5E 100%)',
    bannerGradient: 'linear-gradient(125deg, #831843 0%, #DB2777 58%, #F43F5E 100%)',
    softBg: '#FDF2F8',
    formulaBg: '#FCE7F3',
    clauseBg: '#EEF2FF',
    clauseHeading: '#3730A3',
    clauseDivider: 'rgba(55, 48, 163, 0.2)',
    darkText: '#9D174D',
  },
  CE3602: {
    primary: '#9333EA',
    gradient: 'linear-gradient(125deg, #9333EA 0%, #C026D3 100%)',
    bannerGradient: 'linear-gradient(125deg, #4C1D95 0%, #9333EA 58%, #C026D3 100%)',
    softBg: '#FAF5FF',
    formulaBg: '#F3E8FF',
    clauseBg: '#FFF1F2',
    clauseHeading: '#BE123C',
    clauseDivider: 'rgba(190, 18, 60, 0.2)',
    darkText: '#6B21A8',
  },
  CE25404: {
    primary: '#059669',
    gradient: 'linear-gradient(125deg, #059669 0%, #65A30D 100%)',
    bannerGradient: 'linear-gradient(125deg, #064E3B 0%, #059669 58%, #65A30D 100%)',
    softBg: '#ECFDF5',
    formulaBg: '#D1FAE5',
    clauseBg: '#FFFBEB',
    clauseHeading: '#B45309',
    clauseDivider: 'rgba(180, 83, 9, 0.2)',
    darkText: '#065F46',
  },
  CE3601: {
    primary: '#EA580C',
    gradient: 'linear-gradient(125deg, #EA580C 0%, #F59E0B 100%)',
    bannerGradient: 'linear-gradient(125deg, #7C2D12 0%, #EA580C 58%, #F59E0B 100%)',
    softBg: '#FFF7ED',
    formulaBg: '#FFEDD5',
    clauseBg: '#F0F9FF',
    clauseHeading: '#0369A1',
    clauseDivider: 'rgba(3, 105, 161, 0.2)',
    darkText: '#9A3412',
  },
};

function getStandardColor(standard: string): string {
  const s = standard.toUpperCase();
  if (s.includes('456')) return '#059669';
  if (s.includes('800')) return '#EA580C';
  if (s.includes('1893')) return '#E11D48';
  if (s.includes('875')) return '#2563EB';
  if (s.includes('IRC')) return '#9333EA';
  if (s.includes('1608') || s.includes('2062')) return '#4F46E5';
  if (s.includes('3370') || s.includes('2825') || s.includes('ASME')) return '#0D9488';
  if (s.includes('SP 16')) return '#B45309';
  return '#0F172A';
}

export default function SubjectClausesView({
  initialCourse,
  onOpen3D,
  onOpen2D,
  onOpenScenarios,
  onBack,
}: SubjectClausesViewProps) {
  const [selectedCode, setSelectedCode] = useState<CourseCode>(initialCourse);
  const [query, setQuery] = useState('');
  const [collapsedUnits, setCollapsedUnits] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const unitRefs = useRef<Record<string, HTMLElement | null>>({});

  const subject = useMemo(
    () => SUBJECT_SPLITUPS.find((s) => s.code === selectedCode) ?? SUBJECT_SPLITUPS[0],
    [selectedCode],
  );
  const theme = SUBJECT_THEMES[subject.code];

  const normalizedQuery = query.trim().toLowerCase();

  const matchesBySubject = useMemo(() => {
    const counts: Record<string, number> = {};
    SUBJECT_SPLITUPS.forEach((s) => {
      if (!normalizedQuery) {
        counts[s.code] = s.units.length;
        return;
      }
      counts[s.code] = s.units.filter((u) =>
        [
          u.title,
          ...u.topics,
          ...u.formulas.flatMap((f) => [f.name, f.expr, f.variables]),
          ...u.clauses.flatMap((c) => [c.standard, c.clause, c.topic]),
        ]
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery),
      ).length;
    });
    return counts;
  }, [normalizedQuery]);

  const filteredUnits = useMemo(() => {
    if (!normalizedQuery) return subject.units;
    return subject.units.filter((u) => {
      const hay = [
        u.title,
        ...u.topics,
        ...u.formulas.flatMap((f) => [f.name, f.expr, f.variables]),
        ...u.clauses.flatMap((c) => [c.standard, c.clause, c.topic]),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [subject, normalizedQuery]);

  const totalFormulas = useMemo(
    () => subject.units.reduce((sum, u) => sum + u.formulas.length, 0),
    [subject],
  );
  const totalClauses = useMemo(
    () => subject.units.reduce((sum, u) => sum + u.clauses.length, 0),
    [subject],
  );
  const globalMatchCount = useMemo(
    () => Object.values(matchesBySubject).reduce((a, b) => a + b, 0),
    [matchesBySubject],
  );

  const toggleUnit = (unitKey: string) => {
    setCollapsedUnits((prev) => ({ ...prev, [unitKey]: !prev[unitKey] }));
  };

  const setAllUnits = (collapsed: boolean) => {
    const next: Record<string, boolean> = {};
    subject.units.forEach((u) => {
      next[`${subject.code}-${u.unitNumber}`] = collapsed;
    });
    setCollapsedUnits(next);
  };

  const allCollapsed =
    filteredUnits.length > 0 &&
    filteredUnits.every((u) => collapsedUnits[`${subject.code}-${u.unitNumber}`]);

  const handleJumpToUnit = (unitNumber: number) => {
    const key = `${subject.code}-${unitNumber}`;
    setCollapsedUnits((prev) => ({ ...prev, [key]: false }));
    window.setTimeout(() => {
      unitRefs.current[key]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  const handleCopyFormula = (key: string, expr: string) => {
    navigator.clipboard?.writeText(expr).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((curr) => (curr === key ? null : curr));
    }, 1500);
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#FFFDF7]">
      {/* Sub-header & Search */}
      <div className="shrink-0 border-b-2 border-slate-900 bg-white px-5 py-3">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1 font-bold text-slate-900 hover:text-[#2563EB]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Hub
              </button>
              <span aria-hidden="true">·</span>
              <span className="font-semibold">Subject-Wise Reference Splitup</span>
            </div>
            <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-slate-950">
              Unit Splitup, Computing Formulas & Code Book Clauses
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search formula, Cl. 38.1, IS 800..."
                className="w-[245px] rounded-lg border-[1.5px] border-slate-900 bg-[#FFFDF7] py-1.5 pl-8 pr-7 text-xs font-medium text-slate-950 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DB2777]/25"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-900"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={onOpenScenarios}
              className="neo-btn rounded-lg bg-gradient-to-r from-[#EA580C] via-[#F59E0B] to-[#FFB703] px-3.5 py-1.5 text-xs font-extrabold text-slate-950 whitespace-nowrap shrink-0"
            >
              Run Sequential Scenarios
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="poster-canvas flex-1 overflow-y-auto px-5 py-5 panel-scroll">
        <div className="mx-auto max-w-7xl space-y-5">
          {/* 6-Subject Vibrant Color-Coded Splitup Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {SUBJECT_SPLITUPS.map((s) => {
              const t = SUBJECT_THEMES[s.code];
              const active = s.code === selectedCode;
              const matchCnt = matchesBySubject[s.code] ?? 0;
              const formulaCnt = s.units.reduce((sum, u) => sum + u.formulas.length, 0);
              const clauseCnt = s.units.reduce((sum, u) => sum + u.clauses.length, 0);

              return (
                <button
                  key={s.code}
                  type="button"
                  onClick={() => setSelectedCode(s.code)}
                  className={`group flex flex-col overflow-hidden rounded-xl text-left transition-all ${
                    active
                      ? 'neo-card -translate-y-1'
                      : 'neo-card-sm bg-white hover:-translate-y-0.5'
                  }`}
                  style={{ backgroundColor: active ? t.softBg : '#FFFFFF' }}
                >
                  {/* Saturated Gradient Swatch Band */}
                  <div
                    className="flex items-center justify-between px-3 py-2 text-white border-b-[1.5px] border-slate-900"
                    style={{ background: t.gradient }}
                  >
                    <span className="font-mono text-xs font-extrabold tracking-tight">
                      {s.code}
                    </span>
                    <span className="font-mono text-[10px] font-bold text-white/95 tnum">
                      {normalizedQuery ? `${matchCnt} hit` : `${s.units.length}U`}
                    </span>
                  </div>

                  {/* Card Info */}
                  <div className="flex flex-1 flex-col justify-between p-2.5">
                    <div
                      className="text-[12px] font-extrabold leading-tight line-clamp-2"
                      style={{ color: active ? t.darkText : '#0F172A' }}
                    >
                      {s.title}
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-1 text-[10.5px] font-mono text-slate-600 tnum">
                      <span>{formulaCnt} eq</span>
                      <span aria-hidden="true">·</span>
                      <span>{clauseCnt} cl</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Subject Hero Summary Banner */}
          <div
            className="neo-card flex flex-col lg:flex-row lg:items-center justify-between gap-5 rounded-xl p-6 text-white"
            style={{ background: theme.bannerGradient }}
          >
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono">
                <span className="font-extrabold text-[#FDE047]">{subject.code}</span>
                <span aria-hidden="true" className="text-white/50">·</span>
                <span className="text-white/95">{subject.semester}</span>
                <span aria-hidden="true" className="text-white/50">·</span>
                <span className="text-white/95 tnum">L-T-P-C: {subject.ltpc}</span>
                <span aria-hidden="true" className="text-white/50">·</span>
                <span className="font-bold text-white">{subject.primaryCodes.join(' / ')}</span>
              </div>
              <h3 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {subject.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/92">{subject.roleSummary}</p>
            </div>

            {/* Dynamic Quick Stats */}
            <div className="grid grid-cols-3 gap-2.5 shrink-0">
              <div className="rounded-lg border-[1.5px] border-white/35 bg-black/20 px-3.5 py-2.5 text-center">
                <div className="font-mono text-xl font-extrabold text-[#FDE047] tnum">
                  {subject.units.length}
                </div>
                <div className="text-[10.5px] font-semibold uppercase tracking-wider text-white/85">
                  Units
                </div>
              </div>
              <div className="rounded-lg border-[1.5px] border-white/35 bg-black/20 px-3.5 py-2.5 text-center">
                <div className="font-mono text-xl font-extrabold text-white tnum">
                  {totalFormulas}
                </div>
                <div className="text-[10.5px] font-semibold uppercase tracking-wider text-white/85">
                  Formulas
                </div>
              </div>
              <div className="rounded-lg border-[1.5px] border-white/35 bg-black/20 px-3.5 py-2.5 text-center">
                <div className="font-mono text-xl font-extrabold text-white tnum">
                  {totalClauses}
                </div>
                <div className="text-[10.5px] font-semibold uppercase tracking-wider text-white/85">
                  Clauses
                </div>
              </div>
            </div>
          </div>

          {/* Search Status Banner when searching */}
          {normalizedQuery && (
            <div className="neo-card-sm flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#FEF9C3] px-4 py-2 text-xs font-semibold text-slate-900">
              <span>
                Showing <strong>{filteredUnits.length}</strong> unit(s) in {subject.code} (
                <strong>{globalMatchCount}</strong> total matches across all 6 subjects for &ldquo;
                {query}&rdquo;)
              </span>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="font-bold underline hover:text-[#2563EB]"
              >
                Reset search
              </button>
            </div>
          )}

          {/* Unit Quick-Jump & Expand/Collapse Controls */}
          {filteredUnits.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                  Jump to unit:
                </span>
                {filteredUnits.map((u) => (
                  <button
                    key={u.unitNumber}
                    type="button"
                    onClick={() => handleJumpToUnit(u.unitNumber)}
                    className="neo-card-sm inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1 text-xs font-bold text-slate-900 hover:-translate-y-0.5 transition-transform"
                    style={{ backgroundColor: theme.softBg }}
                  >
                    <span
                      className="font-mono font-extrabold"
                      style={{ color: theme.primary }}
                    >
                      U{u.unitNumber}
                    </span>
                    <span className="hidden md:inline max-w-[130px] truncate text-[11px] font-semibold text-slate-700">
                      {u.title}
                    </span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setAllUnits(!allCollapsed)}
                className="neo-btn inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-1.5 text-xs font-bold text-slate-900 hover:bg-amber-50 whitespace-nowrap"
              >
                {allCollapsed ? (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" />
                    Expand All
                  </>
                ) : (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" />
                    Collapse All
                  </>
                )}
              </button>
            </div>
          )}

          {/* Units Breakdown */}
          {filteredUnits.length === 0 ? (
            <div className="neo-card rounded-xl bg-white p-8 text-center text-sm font-medium text-slate-700">
              No units in {subject.code} match &ldquo;{query}&rdquo;. Click another highlighted subject card above or clear the search.
            </div>
          ) : (
            <div className="space-y-5">
              {filteredUnits.map((unit) => {
                const unitKey = `${subject.code}-${unit.unitNumber}`;
                const isCollapsed = Boolean(collapsedUnits[unitKey]);

                return (
                  <section
                    key={unitKey}
                    ref={(el) => {
                      unitRefs.current[unitKey] = el;
                    }}
                    className="neo-card scroll-mt-4 overflow-hidden rounded-xl bg-white"
                  >
                    {/* Unit Header */}
                    <div
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                      style={{
                        background: `linear-gradient(95deg, ${theme.formulaBg} 0%, ${theme.softBg} 60%, #FFFFFF 100%)`,
                        borderBottom: isCollapsed ? 'none' : '2px solid #0F172A',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => toggleUnit(unitKey)}
                        className="flex flex-1 min-w-[220px] items-center gap-3 text-left group"
                        aria-expanded={!isCollapsed}
                      >
                        <span
                          className="neo-card-sm flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-mono text-sm font-extrabold text-white"
                          style={{ background: theme.gradient }}
                        >
                          0{unit.unitNumber}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-base font-extrabold text-slate-950 group-hover:underline">
                              {unit.title}
                            </span>
                            {isCollapsed ? (
                              <ChevronDown className="h-4 w-4 text-slate-600 shrink-0" />
                            ) : (
                              <ChevronUp className="h-4 w-4 text-slate-600 shrink-0" />
                            )}
                          </div>
                          <div className="mt-0.5 text-xs font-medium text-slate-700">
                            {unit.topics.join(' · ')}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onOpen3D(subject.code, unit.model3D)}
                          className="neo-btn inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-bold text-white whitespace-nowrap"
                          style={{ background: theme.gradient }}
                        >
                          <Box className="h-3.5 w-3.5" />
                          Inspect 3D
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpen2D(subject.code, unit.graph2D)}
                          className="neo-btn inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-1.5 text-[11px] font-bold text-slate-900 hover:bg-amber-50 whitespace-nowrap"
                        >
                          <LineChart className="h-3.5 w-3.5" />
                          2D Diagram
                        </button>
                      </div>
                    </div>

                    {/* Two-Column Content: Formulas | Code Book Clauses */}
                    {!isCollapsed && (
                      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] divide-y-2 lg:divide-y-0 lg:divide-x-2 divide-slate-900">
                        {/* Computing Formulas */}
                        <div className="p-5 bg-white">
                          <div className="mb-3 flex items-center justify-between gap-2">
                            <span
                              className="text-xs font-extrabold uppercase tracking-wider"
                              style={{ color: theme.darkText }}
                            >
                              Computing Formulas ({unit.formulas.length})
                            </span>
                            <span className="text-[11px] font-medium text-slate-500">
                              Click copy icon to grab equation
                            </span>
                          </div>

                          <div className="space-y-3.5">
                            {unit.formulas.map((f, fIdx) => {
                              const copyId = `${unitKey}-f-${fIdx}`;
                              const isCopied = copiedKey === copyId;

                              return (
                                <div key={f.name} className="space-y-1.5">
                                  <div className="flex items-baseline justify-between gap-2">
                                    <div className="flex items-baseline gap-2 min-w-0">
                                      <span
                                        className="font-mono text-[11px] font-extrabold tnum"
                                        style={{ color: theme.primary }}
                                      >
                                        {unit.unitNumber}.{fIdx + 1}
                                      </span>
                                      <span className="text-xs font-bold text-slate-950 truncate">
                                        {f.name}
                                      </span>
                                    </div>
                                    <span className="font-mono text-[10.5px] font-bold text-slate-600 shrink-0">
                                      {f.outputUnit}
                                    </span>
                                  </div>

                                  <div
                                    className="flex items-center justify-between gap-2 rounded-lg border-[1.5px] border-slate-900 px-3 py-2"
                                    style={{ backgroundColor: theme.softBg }}
                                  >
                                    <code className="font-mono text-[12px] font-bold leading-relaxed text-slate-950 break-words">
                                      {f.expr}
                                    </code>
                                    <button
                                      type="button"
                                      onClick={() => handleCopyFormula(copyId, f.expr)}
                                      className="shrink-0 rounded-md border border-slate-900/20 bg-white p-1.5 text-slate-700 hover:border-slate-900 hover:text-slate-950 transition-colors"
                                      title="Copy formula"
                                      aria-label={`Copy ${f.name}`}
                                    >
                                      {isCopied ? (
                                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                                      ) : (
                                        <Copy className="h-3.5 w-3.5" />
                                      )}
                                    </button>
                                  </div>

                                  <div className="text-[11px] text-slate-600 pl-0.5">
                                    {f.variables}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Code Book Clauses — Complementary Distinct Tint */}
                        <div className="p-5" style={{ backgroundColor: theme.clauseBg }}>
                          <div
                            className="mb-3 text-xs font-extrabold uppercase tracking-wider"
                            style={{ color: theme.clauseHeading }}
                          >
                            Code Book Clauses & Standards ({unit.clauses.length})
                          </div>

                          <div
                            className="divide-y"
                            style={{ borderColor: theme.clauseDivider }}
                          >
                            {unit.clauses.map((cl) => {
                              const stdColor = getStandardColor(cl.standard);
                              return (
                                <div
                                  key={`${cl.standard}-${cl.clause}`}
                                  className="py-3 first:pt-0 last:pb-0"
                                  style={{ borderColor: theme.clauseDivider }}
                                >
                                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                                    <span
                                      className="inline-block h-2.5 w-2.5 rounded-sm border border-slate-900 shrink-0"
                                      style={{ backgroundColor: stdColor }}
                                      aria-hidden="true"
                                    />
                                    <span className="font-extrabold text-slate-950">
                                      {cl.standard}
                                    </span>
                                    <span aria-hidden="true" className="text-slate-400">
                                      ·
                                    </span>
                                    <span
                                      className="font-extrabold"
                                      style={{ color: stdColor }}
                                    >
                                      {cl.clause}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-xs font-medium leading-snug text-slate-800">
                                    {cl.topic}
                                  </p>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
