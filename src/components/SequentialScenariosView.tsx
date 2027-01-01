import { useEffect, useMemo, useState } from 'react';
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Box,
  LineChart,
  ArrowDown,
  ArrowLeft,
} from 'lucide-react';
import { SEQUENTIAL_SCENARIOS } from '../data/subjectFormulaClauses';
import { COURSE_MAP, type CourseCode, type Graph2DId, type Model3DId } from '../data/curriculum';

interface SequentialScenariosViewProps {
  onOpen3D: (course: CourseCode, model: Model3DId) => void;
  onOpen2D: (course: CourseCode, graph: Graph2DId) => void;
  onOpenFormulas: (course: CourseCode) => void;
  onBack: () => void;
}

export default function SequentialScenariosView({
  onOpen3D,
  onOpen2D,
  onOpenFormulas,
  onBack,
}: SequentialScenariosViewProps) {
  const [scenarioId, setScenarioId] = useState(SEQUENTIAL_SCENARIOS[0].id);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const scenario = useMemo(
    () => SEQUENTIAL_SCENARIOS.find((s) => s.id === scenarioId) ?? SEQUENTIAL_SCENARIOS[0],
    [scenarioId],
  );

  const buildDefaults = (scId: string) => {
    const sc = SEQUENTIAL_SCENARIOS.find((s) => s.id === scId) ?? SEQUENTIAL_SCENARIOS[0];
    const out: Record<string, number> = {};
    sc.params.forEach((p) => {
      out[p.key] = p.defaultVal;
    });
    return out;
  };

  const [values, setValues] = useState<Record<string, number>>(() =>
    buildDefaults(SEQUENTIAL_SCENARIOS[0].id),
  );

  const handleSelectScenario = (id: string) => {
    setScenarioId(id);
    setValues(buildDefaults(id));
    setActiveStepIdx(0);
    setPlaying(false);
  };

  const steps = useMemo(() => scenario.compute(values), [scenario, values]);
  const activeStep = steps[activeStepIdx] ?? steps[0];

  // Auto-advance sequence walkthrough when playing
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setActiveStepIdx((idx) => {
        if (idx >= steps.length - 1) {
          setPlaying(false);
          return idx;
        }
        return idx + 1;
      });
    }, 2800);
    return () => window.clearInterval(timer);
  }, [playing, steps.length]);

  const progressPct = ((activeStepIdx + 1) / Math.max(steps.length, 1)) * 100;

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#FFFDF7]">
      {/* Header & Scenario Tabs */}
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
              <span className="font-mono font-semibold text-slate-700">
                CE25301 ➔ CE25401 ➔ CE3502 ➔ CE3602 ➔ CE25404 ➔ CE3601
              </span>
            </div>
            <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-slate-950">
              End-to-End Sequential Engineering Scenarios
            </h2>
          </div>

          {/* Playback Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveStepIdx((i) => Math.max(0, i - 1))}
              disabled={activeStepIdx === 0}
              className="neo-btn rounded-md bg-white p-1.5 text-slate-900 disabled:opacity-40"
              aria-label="Previous step"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (activeStepIdx >= steps.length - 1 && !playing) setActiveStepIdx(0);
                setPlaying((p) => !p);
              }}
              className="neo-btn inline-flex items-center gap-1.5 rounded-md bg-gradient-to-r from-[#FFB703] to-[#FF6B1A] px-3.5 py-1.5 text-xs font-extrabold text-slate-950 whitespace-nowrap"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playing ? 'Pause' : 'Play Sequence'}
            </button>
            <button
              type="button"
              onClick={() => setActiveStepIdx((i) => Math.min(steps.length - 1, i + 1))}
              disabled={activeStepIdx === steps.length - 1}
              className="neo-btn rounded-md bg-white p-1.5 text-slate-900 disabled:opacity-40"
              aria-label="Next step"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setActiveStepIdx(0);
                setValues(buildDefaults(scenarioId));
              }}
              className="neo-btn rounded-md bg-white p-1.5 text-slate-900"
              title="Reset scenario values"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Scenario Switcher Tabs */}
        <div className="mx-auto mt-3 flex max-w-7xl items-center gap-2 overflow-x-auto py-0.5 panel-scroll">
          {SEQUENTIAL_SCENARIOS.map((sc, idx) => {
            const tabGradients = [
              'linear-gradient(95deg, #0284C7, #4F46E5)',
              'linear-gradient(95deg, #EA580C, #D97706)',
              'linear-gradient(95deg, #7C3AED, #2563EB)',
              'linear-gradient(95deg, #059669, #0891B2)',
            ];
            const isSel = sc.id === scenarioId;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => handleSelectScenario(sc.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                  isSel
                    ? 'neo-card-sm text-white -translate-y-0.5'
                    : 'border-[1.5px] border-slate-900/25 bg-[#FFFDF7] text-slate-800 hover:border-slate-900'
                }`}
                style={isSel ? { background: tabGradients[idx % tabGradients.length] } : undefined}
              >
                {sc.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="poster-canvas flex-1 overflow-y-auto px-5 py-5 panel-scroll">
        <div className="mx-auto max-w-7xl space-y-5">
          {/* Rainbow Sequence Progress Track */}
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-extrabold text-slate-950 whitespace-nowrap tnum">
              Stage {activeStepIdx + 1} / {steps.length}
            </span>
            <div className="h-3 flex-1 overflow-hidden rounded-full border-2 border-slate-900 bg-white">
              <div
                className="prism-bar h-full transition-all duration-500 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="font-mono text-xs font-bold text-slate-700 whitespace-nowrap tnum">
              {Math.round(progressPct)}%
            </span>
          </div>

          {/* Brief & Live Input Parameters */}
          <div className="neo-card rounded-xl bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-3xl">
                <div className="font-mono text-[11px] font-bold text-[#4F46E5]">
                  {scenario.designStandards}
                </div>
                <h3 className="mt-0.5 text-lg sm:text-xl font-extrabold text-slate-950">
                  {scenario.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">
                  {scenario.realWorldBrief}
                </p>
              </div>
            </div>

            {/* Interactive Parameter Sliders */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-t-2 border-slate-900/15 pt-4">
              {scenario.params.map((p) => (
                <label key={p.key} className="flex flex-col gap-1.5 text-xs text-slate-800">
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-bold">{p.label}</span>
                    <span className="font-mono font-extrabold text-[#4F46E5] tnum whitespace-nowrap">
                      {values[p.key]} {p.unit}
                    </span>
                  </span>
                  <input
                    type="range"
                    min={p.min}
                    max={p.max}
                    step={p.step}
                    value={values[p.key] ?? p.defaultVal}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, [p.key]: Number(e.target.value) }))
                    }
                    className="eng-slider"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Interactive 6-Stage Horizontal Stepper — Bold Color Blocks Per Subject */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {steps.map((st, idx) => {
              const c = COURSE_MAP[st.course];
              const isActive = idx === activeStepIdx;
              const isCompleted = idx < activeStepIdx;
              return (
                <button
                  key={st.stepNumber}
                  type="button"
                  onClick={() => {
                    setActiveStepIdx(idx);
                    setPlaying(false);
                  }}
                  className={`rounded-lg p-3 text-left transition-all ${
                    isActive
                      ? 'neo-card -translate-y-1'
                      : 'neo-card-sm hover:-translate-y-0.5'
                  }`}
                  style={{
                    backgroundColor: isActive
                      ? c.accentColor
                      : isCompleted
                        ? `${c.accentColor}22`
                        : '#FFFFFF',
                  }}
                >
                  <div className="flex items-center justify-between gap-1 font-mono text-[11px]">
                    <span
                      className="font-extrabold"
                      style={{ color: isActive ? '#FFFFFF' : c.accentColor }}
                    >
                      0{st.stepNumber} · {st.course}
                    </span>
                    {st.status === 'ok' ? (
                      <CheckCircle2
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isActive ? 'text-emerald-200' : 'text-emerald-700'
                        }`}
                      />
                    ) : (
                      <AlertTriangle
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isActive ? 'text-amber-200' : 'text-amber-700'
                        }`}
                      />
                    )}
                  </div>
                  <div
                    className={`mt-1 text-[11.5px] font-bold leading-snug ${
                      isActive ? 'text-white' : 'text-slate-950'
                    }`}
                  >
                    {st.phaseTitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Focused Active Step Deep-Dive + Sequence Handoff */}
          <div className="neo-card rounded-xl bg-white overflow-hidden">
            <div
              className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-900 px-5 py-3.5 text-white"
              style={{
                background: `linear-gradient(110deg, #0B1120 0%, ${COURSE_MAP[activeStep.course].accentColor} 80%)`,
              }}
            >
              <div>
                <div className="flex items-center gap-2 font-mono text-xs text-[#FFB703]">
                  <span className="font-extrabold">
                    Step {activeStep.stepNumber} of 6 · {activeStep.course}
                  </span>
                  <span aria-hidden="true" className="text-white/50">·</span>
                  <span className="text-white/90">{COURSE_MAP[activeStep.course].title}</span>
                </div>
                <h4 className="mt-0.5 text-lg sm:text-xl font-extrabold text-white">
                  {activeStep.phaseTitle}
                </h4>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenFormulas(activeStep.course)}
                  className="neo-btn rounded-md bg-white px-2.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-50 whitespace-nowrap"
                >
                  All Clauses
                </button>
                <button
                  type="button"
                  onClick={() => onOpen3D(activeStep.course, activeStep.model3D)}
                  className="neo-btn inline-flex items-center gap-1.5 rounded-md bg-[#FFB703] px-3 py-1.5 text-xs font-extrabold text-slate-950 whitespace-nowrap"
                >
                  <Box className="h-3.5 w-3.5" />
                  Inspect 3D Model
                </button>
                <button
                  type="button"
                  onClick={() => onOpen2D(activeStep.course, activeStep.graph2D)}
                  className="neo-btn inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-50 whitespace-nowrap"
                >
                  <LineChart className="h-3.5 w-3.5" />
                  2D Diagram
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 divide-y-2 lg:divide-y-0 lg:divide-x-2 divide-slate-900">
              {/* Left: Engineering Calculation */}
              <div className="p-5 space-y-4 bg-white">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                    Engineering Action
                  </div>
                  <p className="mt-1 text-sm font-medium text-slate-800 leading-relaxed">
                    {activeStep.engineeringAction}
                  </p>
                </div>

                <div
                  className="rounded-lg border-[1.5px] border-slate-900 p-3.5 space-y-2"
                  style={{ backgroundColor: `${COURSE_MAP[activeStep.course].accentColor}14` }}
                >
                  <div
                    className="text-[11px] font-extrabold uppercase tracking-wider"
                    style={{ color: COURSE_MAP[activeStep.course].accentColor }}
                  >
                    Formula & Live Substitution
                  </div>
                  <div className="font-mono text-xs font-extrabold text-slate-950">
                    {activeStep.formulaUsed}
                  </div>
                  <div className="border-t border-slate-900/20 pt-2 font-mono text-xs font-semibold text-slate-800 tnum">
                    {activeStep.substitution}
                  </div>
                </div>

                <div className="neo-card-sm flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#0B1120] px-4 py-3 text-white">
                  <div>
                    <div className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                      Computed Output
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-extrabold text-[#FFB703] tnum">
                      {activeStep.outputValue}
                    </div>
                  </div>
                  <div
                    className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                      activeStep.status === 'ok' ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                  >
                    {activeStep.status === 'ok' ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                    )}
                    {activeStep.statusText}
                  </div>
                </div>
              </div>

              {/* Right: Handoff Chain & Code Book Verification */}
              <div className="p-5 space-y-4 bg-[#FFFDF7]">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                    Input from Preceding Stage
                  </div>
                  <p className="mt-1 text-xs font-medium leading-relaxed text-slate-700">
                    {activeStep.inputFromPrev}
                  </p>
                </div>

                <div className="rounded-lg border-[1.5px] border-slate-900 bg-[#ECFDF5] p-3.5">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-900">
                    Governing Code Book Clause
                  </div>
                  <div className="mt-1 font-mono text-xs font-extrabold text-emerald-950">
                    {activeStep.clauseRef}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                    Output Passed to Next Course
                  </div>
                  <p className="mt-1 text-xs font-medium leading-relaxed text-slate-700">
                    {activeStep.outputPassedNext}
                  </p>
                  {activeStepIdx < steps.length - 1 && (
                    <button
                      type="button"
                      onClick={() => setActiveStepIdx((i) => i + 1)}
                      className="neo-btn mt-3 inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-amber-100"
                    >
                      Continue to Step {activeStepIdx + 2} ({steps[activeStepIdx + 1].course})
                      <ArrowDown className="h-3.5 w-3.5 -rotate-90" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Complete 6-Step Summary Ledger Table */}
          <div className="neo-card overflow-x-auto rounded-xl bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b-2 border-slate-900 bg-[#0B1120] text-white">
                <tr>
                  <th className="px-4 py-3 font-bold">Seq.</th>
                  <th className="px-4 py-3 font-bold">Subject</th>
                  <th className="px-4 py-3 font-bold">Key Formula</th>
                  <th className="px-4 py-3 font-bold">Live Result</th>
                  <th className="px-4 py-3 font-bold">Code Clause</th>
                  <th className="px-4 py-3 font-bold">Check</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {steps.map((st, idx) => (
                  <tr
                    key={st.stepNumber}
                    onClick={() => setActiveStepIdx(idx)}
                    className={`cursor-pointer transition-colors ${
                      idx === activeStepIdx ? 'bg-amber-100/75' : 'hover:bg-sky-50/60'
                    }`}
                  >
                    <td className="px-4 py-2.5 font-mono font-bold text-slate-600 tnum">
                      0{st.stepNumber}
                    </td>
                    <td
                      className="px-4 py-2.5 font-mono font-extrabold"
                      style={{ color: COURSE_MAP[st.course].accentColor }}
                    >
                      {st.course}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[11px] font-medium text-slate-800">
                      {st.formulaUsed}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[11px] font-bold text-slate-950 tnum">
                      {st.outputValue}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[11px] font-bold text-emerald-800">
                      {st.clauseRef}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 font-bold ${
                          st.status === 'ok' ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {st.status === 'ok' ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <AlertTriangle className="h-3.5 w-3.5" />
                        )}
                        {st.status === 'ok' ? 'Safe' : 'Review'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
