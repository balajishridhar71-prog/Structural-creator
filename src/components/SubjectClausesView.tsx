import { useMemo, useState } from 'react';
import { Search, Box, LineChart, ArrowLeft } from 'lucide-react';
import { SUBJECT_SPLITUPS } from '../data/subjectFormulaClauses';
import type { CourseCode, Graph2DId, Model3DId } from '../data/curriculum';

interface SubjectClausesViewProps {
  initialCourse: CourseCode;
  onOpen3D: (course: CourseCode, model: Model3DId) => void;
  onOpen2D: (course: CourseCode, graph: Graph2DId) => void;
  onOpenScenarios: () => void;
  onBack: () => void;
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

  const subject = useMemo(
    () => SUBJECT_SPLITUPS.find((s) => s.code === selectedCode) ?? SUBJECT_SPLITUPS[0],
    [selectedCode],
  );

  const normalizedQuery = query.trim().toLowerCase();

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

  // Also show cross-subject matches count when searching
  const globalMatchCount = useMemo(() => {
    if (!normalizedQuery) return 0;
    return SUBJECT_SPLITUPS.reduce((sum, s) => {
      return (
        sum +
        s.units.filter((u) =>
          [
            u.title,
            ...u.topics,
            ...u.formulas.flatMap((f) => [f.name, f.expr, f.variables]),
            ...u.clauses.flatMap((c) => [c.standard, c.clause, c.topic]),
          ]
            .join(' ')
            .toLowerCase()
            .includes(normalizedQuery),
        ).length
      );
    }, 0);
  }, [normalizedQuery]);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#FFFDF7]">
      {/* Sub-header & Subject Tabs */}
      <div className="shrink-0 border-b-2 border-slate-900 bg-white px-5 py-3.5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1 font-bold text-slate-800 hover:text-[#4F46E5]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Hub
              </button>
              <span aria-hidden="true">·</span>
              <span className="font-semibold">Subject-Wise Reference</span>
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
                className="w-[235px] rounded-lg border-[1.5px] border-slate-900 bg-[#FFFDF7] py-1.5 pl-8 pr-3 text-xs font-medium text-slate-950 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25"
              />
            </div>
            <button
              type="button"
              onClick={onOpenScenarios}
              className="neo-btn rounded-lg bg-gradient-to-r from-[#FFB703] to-[#FF6B1A] px-3.5 py-1.5 text-xs font-extrabold text-slate-950 whitespace-nowrap shrink-0"
            >
              Run Sequential Scenarios
            </button>
          </div>
        </div>

        {/* Subject Segmented Tabs */}
        <div className="mx-auto mt-3 flex max-w-7xl items-center gap-2 overflow-x-auto py-0.5 panel-scroll">
          {SUBJECT_SPLITUPS.map((s) => {
            const active = s.code === selectedCode;
            return (
              <button
                key={s.code}
                type="button"
                onClick={() => setSelectedCode(s.code)}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                  active
                    ? 'neo-card-sm text-white -translate-y-0.5'
                    : 'border-[1.5px] border-slate-900/25 bg-[#FFFDF7] text-slate-800 hover:border-slate-900'
                }`}
                style={active ? { backgroundColor: s.accentColor } : undefined}
              >
                <span className="font-mono font-extrabold">{s.code}</span>
                <span className={`hidden sm:inline font-medium ${active ? 'text-white/90' : 'text-slate-600'}`}>
                  {s.title.split(' ').slice(0, 2).join(' ')}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Subject Content */}
      <div className="poster-canvas flex-1 overflow-y-auto px-5 py-6 panel-scroll">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* Subject Summary Banner — Bold Neo-Swiss Poster Card */}
          <div
            className="neo-card flex flex-wrap items-start justify-between gap-4 rounded-xl p-6 text-white"
            style={{
              background: `linear-gradient(125deg, #0B1120 0%, ${subject.accentColor} 65%, ${subject.accentColor}DD 100%)`,
            }}
          >
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono text-[#FFB703]">
                <span className="font-extrabold">{subject.code}</span>
                <span aria-hidden="true" className="text-white/50">·</span>
                <span className="text-white/90">{subject.semester}</span>
                <span aria-hidden="true" className="text-white/50">·</span>
                <span className="text-white/90 tnum">L-T-P-C: {subject.ltpc}</span>
                <span aria-hidden="true" className="text-white/50">·</span>
                <span className="text-white font-bold">{subject.primaryCodes.join(' / ')}</span>
              </div>
              <h3 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {subject.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/90">{subject.roleSummary}</p>
            </div>
            {normalizedQuery && (
              <div className="rounded-md border-[1.5px] border-white/40 bg-black/25 px-3 py-1.5 text-xs text-white font-semibold">
                Showing <strong>{filteredUnits.length}</strong> unit(s) here ({globalMatchCount} matches across all 6 subjects)
              </div>
            )}
          </div>

          {/* Units Breakdown */}
          {filteredUnits.length === 0 ? (
            <div className="neo-card rounded-xl bg-white p-8 text-center text-sm font-medium text-slate-700">
              No units in {subject.code} match &ldquo;{query}&rdquo;. Clear the search or switch subject tabs above.
            </div>
          ) : (
            <div className="space-y-6">
              {filteredUnits.map((unit) => (
                <section
                  key={`${subject.code}-${unit.unitNumber}`}
                  className="neo-card overflow-hidden rounded-xl bg-white"
                >
                  {/* Unit Header */}
                  <div
                    className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-900 px-5 py-3.5"
                    style={{
                      background: `linear-gradient(95deg, ${subject.accentColor}26 0%, #FFFDF7 72%)`,
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="neo-card-sm flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-mono text-sm font-extrabold text-white"
                        style={{ backgroundColor: subject.accentColor }}
                      >
                        0{unit.unitNumber}
                      </span>
                      <div>
                        <div className="text-base font-extrabold text-slate-950">
                          {unit.title}
                        </div>
                        <div className="mt-0.5 text-xs font-medium text-slate-700">
                          {unit.topics.join(' · ')}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpen3D(subject.code, unit.model3D)}
                        className="neo-btn inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-bold text-white whitespace-nowrap"
                        style={{ backgroundColor: subject.accentColor }}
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
                  <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] divide-y-2 lg:divide-y-0 lg:divide-x-2 divide-slate-900">
                    {/* Computing Formulas */}
                    <div className="p-5 bg-white">
                      <div
                        className="mb-3 text-xs font-extrabold uppercase tracking-wider"
                        style={{ color: subject.accentColor }}
                      >
                        Computing Formulas
                      </div>
                      <div className="space-y-3">
                        {unit.formulas.map((f) => (
                          <div key={f.name} className="space-y-1">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-xs font-bold text-slate-950">{f.name}</span>
                              <span className="font-mono text-[10.5px] font-bold text-slate-600 shrink-0">
                                {f.outputUnit}
                              </span>
                            </div>
                            <div
                              className="rounded-md border-[1.5px] border-slate-900 px-3 py-2 font-mono text-[12px] font-bold leading-relaxed text-slate-950"
                              style={{ backgroundColor: `${subject.accentColor}16` }}
                            >
                              {f.expr}
                            </div>
                            <div className="text-[11px] text-slate-600">
                              {f.variables}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Code Book Clauses */}
                    <div className="bg-[#ECFDF5] p-5">
                      <div className="mb-3 text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                        Code Book Clauses & Standards
                      </div>
                      <div className="divide-y divide-emerald-900/15">
                        {unit.clauses.map((cl) => (
                          <div key={`${cl.standard}-${cl.clause}`} className="py-2.5 first:pt-0 last:pb-0">
                            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                              <span className="font-extrabold text-emerald-950">{cl.standard}</span>
                              <span aria-hidden="true" className="text-emerald-600">·</span>
                              <span className="font-bold text-emerald-800">{cl.clause}</span>
                            </div>
                            <p className="mt-0.5 text-xs font-medium leading-snug text-slate-800">{cl.topic}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
