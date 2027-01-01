import { useMemo, useState } from 'react';
import { Maximize2, Minimize2, ArrowRight } from 'lucide-react';
import {
  COURSE_MAP,
  COURSES,
  CURRICULUM_LINKS,
  LEARNING_PATHS,
  type CourseCode,
  type CourseTopic,
  type CurriculumLink,
  type Graph2DId,
  type LearningPathId,
  type Model3DId,
} from './data/curriculum';
import SyllabusExplorer from './components/SyllabusExplorer';
import CurriculumNetworkGraph from './components/CurriculumNetworkGraph';
import StructuralViewport3D from './components/three/StructuralViewport3D';
import TechnicalGraphs2D from './components/graphs/TechnicalGraphs2D';
import AiTutorBox from './components/AiTutorBox';
import SubjectClausesView from './components/SubjectClausesView';
import SequentialScenariosView from './components/SequentialScenariosView';

type WorkspaceMode = 'workbench' | 'studio3d' | 'diagrams2d' | 'formulas' | 'scenarios' | 'paths';
type InspectorTab = '3d' | '2d' | 'synthesis';

export default function App() {
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('workbench');
  const [selectedCourse, setSelectedCourse] = useState<CourseCode>('CE25301');
  const [activePath, setActivePath] = useState<LearningPathId>('pathA');
  const [expandedCourses, setExpandedCourses] = useState<Record<CourseCode, boolean>>({
    CE25301: true,
    CE25401: false,
    CE3502: false,
    CE3602: false,
    CE25404: false,
    CE3601: false,
  });

  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('3d');
  const [activeModel, setActiveModel] = useState<Model3DId>('beam_fea');
  const [activeGraph, setActiveGraph] = useState<Graph2DId>('sfd_bmd');
  const [tutorFocusSignal, setTutorFocusSignal] = useState(0);
  const [selectedLink, setSelectedLink] = useState<CurriculumLink | null>(null);

  const courseSpec = COURSE_MAP[selectedCourse];
  const activePathSpec = useMemo(
    () => (activePath === 'all' ? null : LEARNING_PATHS.find((p) => p.id === activePath) ?? null),
    [activePath],
  );

  const handleSelectCourse = (code: CourseCode) => {
    setSelectedCourse(code);
    setSelectedLink(null);
    const c = COURSE_MAP[code];
    setActiveModel(c.models[0].id);
    setActiveGraph(c.graphs[0].id);
    setExpandedCourses((prev) => ({ ...prev, [code]: true }));
  };

  const handleToggleExpand = (code: CourseCode) => {
    setExpandedCourses((prev) => ({ ...prev, [code]: !prev[code] }));
  };

  const handleSelectPath = (pathId: LearningPathId) => {
    setActivePath(pathId);
    setSelectedLink(null);
    if (pathId !== 'all') {
      const spec = LEARNING_PATHS.find((p) => p.id === pathId);
      if (spec) {
        setSelectedCourse(spec.recommendedCourse);
        setActiveModel(spec.recommendedModel);
        setActiveGraph(spec.recommendedGraph);
        setExpandedCourses((prev) => ({ ...prev, [spec.recommendedCourse]: true }));
      }
    }
  };

  const handleSelectTopic = (code: CourseCode, topic: CourseTopic) => {
    setSelectedCourse(code);
    setSelectedLink(null);
    if (topic.model3D) setActiveModel(topic.model3D);
    if (topic.graph2D) setActiveGraph(topic.graph2D);
    if (topic.pathIds[0]) setActivePath(topic.pathIds[0]);
    if (workspaceMode === 'paths') setWorkspaceMode('workbench');
  };

  const handleSelectLink = (link: CurriculumLink) => {
    setSelectedLink(link);
    setSelectedCourse(link.to);
    const targetCourse = COURSE_MAP[link.to];
    setActiveModel(targetCourse.models[0].id);
    setActiveGraph(targetCourse.graphs[0].id);
    setInspectorTab('synthesis');
  };

  const handleAskTutorClick = () => {
    if (workspaceMode !== 'workbench') setWorkspaceMode('workbench');
    setTutorFocusSignal((n) => n + 1);
  };

  const connectedIncoming = useMemo(
    () => CURRICULUM_LINKS.filter((l) => l.to === selectedCourse),
    [selectedCourse],
  );
  const connectedOutgoing = useMemo(
    () => CURRICULUM_LINKS.filter((l) => l.from === selectedCourse),
    [selectedCourse],
  );

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#FFFDF7] text-[#0F172A]">
      {/* Strict 3-Zone Top Bar Contract — Deep Midnight Observatory */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-8 bg-[#0B1120] px-5 text-white">
        {/* Zone 1: Single-line wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setWorkspaceMode('workbench');
          }}
          className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
        >
          <span
            className="inline-block h-3.5 w-3.5 rounded-sm bg-gradient-to-br from-[#00A6FB] via-[#D946EF] to-[#FFB703] ring-1 ring-white/40"
            aria-hidden="true"
          />
          Structural Hub
        </a>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-300">
          {([
            ['workbench', 'Network'],
            ['studio3d', '3D Studio'],
            ['diagrams2d', '2D Diagrams'],
            ['formulas', 'Formulas & Codes'],
            ['scenarios', 'Scenarios'],
          ] as const).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              onClick={() => setWorkspaceMode(mode)}
              className={`border-b-[3px] py-1 transition-colors whitespace-nowrap shrink-0 ${
                workspaceMode === mode
                  ? 'border-[#FFB703] text-white font-bold'
                  : 'border-transparent hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={handleAskTutorClick}
            className="neo-btn rounded-lg bg-gradient-to-r from-[#FFB703] via-[#FB8500] to-[#FF6B1A] px-4 py-1.5 text-xs font-extrabold text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap shrink-0"
          >
            Ask Tutor
          </button>
        </div>
      </header>

      {/* Animated Structural Prism Bar */}
      <div className="h-1.5 w-full shrink-0 prism-bar border-b border-slate-900" aria-hidden="true" />

      {/* Workspace Learning Path Filter Strip */}
      <div className="poster-canvas flex shrink-0 flex-wrap items-center justify-between gap-3 border-b-2 border-slate-900 px-4 py-2">
        <div className="flex items-center gap-2 overflow-x-auto py-0.5 panel-scroll">
          <button
            type="button"
            onClick={() => handleSelectPath('all')}
            className={`rounded-md px-3 py-1 text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
              activePath === 'all'
                ? 'neo-card-sm bg-[#0B1120] text-white'
                : 'border-[1.5px] border-slate-900/30 bg-white text-slate-800 hover:border-slate-900 hover:bg-amber-50'
            }`}
          >
            All Courses
          </button>
          {LEARNING_PATHS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handleSelectPath(p.id)}
              className={`rounded-md px-3 py-1 text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                activePath === p.id
                  ? 'neo-card-sm text-white'
                  : 'border-[1.5px] border-slate-900/30 bg-white text-slate-800 hover:border-slate-900'
              }`}
              style={
                activePath === p.id
                  ? { backgroundColor: p.color }
                  : undefined
              }
            >
              {p.shortLabel}
            </button>
          ))}
        </div>

        {/* Mobile mode switcher */}
        <div className="flex md:hidden items-center gap-1 overflow-x-auto rounded-md border-[1.5px] border-slate-900 bg-white p-0.5">
          {([
            ['workbench', 'Hub'],
            ['studio3d', '3D'],
            ['diagrams2d', '2D'],
            ['formulas', 'Codes'],
            ['scenarios', 'Flow'],
          ] as const).map(([mode, lbl]) => (
            <button
              key={mode}
              type="button"
              onClick={() => setWorkspaceMode(mode)}
              className={`rounded px-2 py-1 text-[11px] font-bold whitespace-nowrap ${
                workspaceMode === mode ? 'bg-[#0B1120] text-[#FFB703]' : 'text-slate-700'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        {/* Quiet unboxed curriculum subtitle on wide screens */}
        <div className="hidden xl:flex items-center gap-2 text-xs text-slate-700 font-medium">
          <span className="font-mono font-bold text-slate-900">
            CE25301 ➔ CE25401 ➔ CE3502 ➔ CE3602 ➔ CE25404 & CE3601
          </span>
          <span aria-hidden="true" className="text-slate-400">·</span>
          <span>Mechanics to Design Flow</span>
        </div>
      </div>

      {/* ────────────────── MAIN WORKSPACE CONTENT ────────────────── */}
      <main className="flex-1 min-h-0 overflow-hidden">
        {workspaceMode === 'workbench' && (
          <div className="grid h-full w-full grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)_440px] xl:grid-cols-[300px_minmax(0,1fr)_470px] overflow-y-auto lg:overflow-hidden">
            {/* LEFT PANEL: Syllabus Explorer */}
            <div className="h-[420px] lg:h-full min-h-0">
              <SyllabusExplorer
                selectedCourse={selectedCourse}
                expandedCourses={expandedCourses}
                activePath={activePath}
                onSelectCourse={handleSelectCourse}
                onToggleExpand={handleToggleExpand}
                onSelectTopic={handleSelectTopic}
              />
            </div>

            {/* CENTER PANEL: Master 3D-Perspective Curriculum Network Graph */}
            <div className="h-[460px] lg:h-full min-h-0 border-t-2 lg:border-t-0 lg:border-r-2 border-slate-900">
              <CurriculumNetworkGraph
                selectedCourse={selectedCourse}
                activePath={activePath}
                onSelectCourse={handleSelectCourse}
                onSelectLink={handleSelectLink}
              />
            </div>

            {/* RIGHT PANEL: 3D/2D Visual Synthesis Inspector + AI Tutor */}
            <div className="flex h-[760px] lg:h-full min-h-0 flex-col border-t-2 lg:border-t-0 border-slate-900 bg-[#FFFDF7] overflow-hidden">
              {/* Inspector Header — vivid saturated course color wash */}
              <div
                className="flex items-center justify-between gap-2 border-b-2 border-slate-900 px-3.5 py-2.5"
                style={{
                  background: `linear-gradient(105deg, ${courseSpec.accentColor}2E 0%, #FFFDF7 62%, ${courseSpec.accentColor}14 100%)`,
                }}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-700">
                    <span className="font-extrabold" style={{ color: courseSpec.accentColor }}>
                      {courseSpec.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium">{courseSpec.semester}</span>
                    {courseSpec.codeStandard && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-bold text-slate-900">{courseSpec.codeStandard}</span>
                      </>
                    )}
                  </div>
                  <h3 className="truncate text-sm font-extrabold text-slate-950">
                    {courseSpec.title}
                  </h3>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="flex items-center rounded-md border-[1.5px] border-slate-900 bg-white p-0.5">
                    {([
                      ['3d', '3D Model'],
                      ['2d', '2D Graphs'],
                      ['synthesis', 'Synthesis'],
                    ] as const).map(([tab, lbl]) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setInspectorTab(tab)}
                        className={`rounded px-2 py-1 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 ${
                          inspectorTab === tab
                            ? 'text-white'
                            : 'text-slate-700 hover:text-slate-950'
                        }`}
                        style={
                          inspectorTab === tab
                            ? { backgroundColor: courseSpec.accentColor }
                            : undefined
                        }
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                  {inspectorTab !== 'synthesis' && (
                    <button
                      type="button"
                      onClick={() =>
                        setWorkspaceMode(inspectorTab === '3d' ? 'studio3d' : 'diagrams2d')
                      }
                      className="neo-card-sm rounded-md bg-white p-1.5 text-slate-800 hover:bg-amber-100"
                      title="Expand inspector"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Inspector Active Body */}
              <div className="flex-1 min-h-0 overflow-hidden">
                {inspectorTab === '3d' && (
                  <StructuralViewport3D
                    modelId={activeModel}
                    onSelectModel={setActiveModel}
                    compact
                  />
                )}
                {inspectorTab === '2d' && (
                  <TechnicalGraphs2D
                    graphId={activeGraph}
                    onSelectGraph={setActiveGraph}
                  />
                )}
                {inspectorTab === 'synthesis' && (
                  <div className="poster-canvas h-full overflow-y-auto p-4 space-y-4 panel-scroll">
                    {selectedLink && (
                      <div className="neo-card-sm rounded-lg bg-[#E0F2FE] p-3.5">
                        <div className="font-mono text-[11px] font-extrabold text-[#0369A1]">
                          Active Link: {selectedLink.from} ➔ {selectedLink.to}
                        </div>
                        <div className="mt-0.5 text-sm font-extrabold text-slate-950">
                          {selectedLink.label}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-800">
                          {selectedLink.mechanism}
                        </p>
                      </div>
                    )}

                    <div className="neo-card-sm rounded-lg bg-white p-3.5">
                      <div className="text-xs font-extrabold text-slate-950">Course Role</div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-700">
                        {courseSpec.summary}
                      </p>
                    </div>

                    {activePathSpec && (
                      <div
                        className="neo-card-sm rounded-lg p-3.5"
                        style={{ backgroundColor: `${activePathSpec.color}18` }}
                      >
                        <div
                          className="text-xs font-extrabold"
                          style={{ color: activePathSpec.color }}
                        >
                          {activePathSpec.title}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-800">
                          {activePathSpec.insight}
                        </p>
                        <div className="mt-2 rounded border-[1.5px] border-slate-900/20 bg-white/85 px-2.5 py-1.5 font-mono text-[11px] font-bold text-slate-900">
                          {activePathSpec.formulaChain.join(' ➔ ')}
                        </div>
                      </div>
                    )}

                    {connectedIncoming.length > 0 && (
                      <div>
                        <div className="mb-1.5 text-xs font-extrabold text-slate-950">
                          Builds On (Prerequisites)
                        </div>
                        <div className="space-y-1.5">
                          {connectedIncoming.map((l) => (
                            <button
                              key={l.id}
                              type="button"
                              onClick={() => handleSelectCourse(l.from)}
                              className="neo-card-sm flex w-full items-start justify-between gap-2 rounded-md bg-white px-3 py-2 text-left transition-transform hover:-translate-y-0.5 hover:bg-sky-50"
                            >
                              <div>
                                <div className="font-mono text-[11px] font-extrabold text-[#0284C7]">
                                  {l.from}
                                </div>
                                <div className="text-[11px] font-medium text-slate-800">{l.label}</div>
                              </div>
                              <ArrowRight className="mt-1 h-3.5 w-3.5 text-slate-900 shrink-0" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {connectedOutgoing.length > 0 && (
                      <div>
                        <div className="mb-1.5 text-xs font-extrabold text-slate-950">
                          Feeds Into (Downstream)
                        </div>
                        <div className="space-y-1.5">
                          {connectedOutgoing.map((l) => (
                            <button
                              key={l.id}
                              type="button"
                              onClick={() => handleSelectCourse(l.to)}
                              className="neo-card-sm flex w-full items-start justify-between gap-2 rounded-md bg-white px-3 py-2 text-left transition-transform hover:-translate-y-0.5 hover:bg-emerald-50"
                            >
                              <div>
                                <div className="font-mono text-[11px] font-extrabold text-[#059669]">
                                  {l.to}
                                </div>
                                <div className="text-[11px] font-medium text-slate-800">{l.label}</div>
                              </div>
                              <ArrowRight className="mt-1 h-3.5 w-3.5 text-slate-900 shrink-0" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="pt-1 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setInspectorTab('3d')}
                        className="neo-btn rounded-md px-3 py-1.5 text-xs font-bold text-white"
                        style={{ backgroundColor: courseSpec.accentColor }}
                      >
                        Open 3D Model
                      </button>
                      <button
                        type="button"
                        onClick={() => setInspectorTab('2d')}
                        className="neo-btn rounded-md bg-white px-3 py-1.5 text-xs font-bold text-slate-900 hover:bg-sky-50"
                      >
                        Open 2D Graphs
                      </button>
                      <button
                        type="button"
                        onClick={() => setWorkspaceMode('formulas')}
                        className="neo-btn rounded-md bg-[#FEF3C7] px-3 py-1.5 text-xs font-bold text-slate-950"
                      >
                        Formulas & Codes
                      </button>
                      <button
                        type="button"
                        onClick={() => setWorkspaceMode('scenarios')}
                        className="neo-btn rounded-md bg-[#DCFCE7] px-3 py-1.5 text-xs font-bold text-slate-950"
                      >
                        Sequential Scenarios
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom-Right Interactive AI Assistant Box */}
              <AiTutorBox
                selectedCourse={selectedCourse}
                activePath={activePath}
                activeView={`${inspectorTab}:${activeModel}`}
                onJumpToCourse={handleSelectCourse}
                focusSignal={tutorFocusSignal}
              />
            </div>
          </div>
        )}

        {workspaceMode === 'studio3d' && (
          <div className="relative h-full w-full">
            <button
              type="button"
              onClick={() => setWorkspaceMode('workbench')}
              className="neo-btn absolute right-20 top-3 z-20 inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-slate-900 hover:bg-amber-100"
            >
              <Minimize2 className="h-3.5 w-3.5" />
              Back to Hub
            </button>
            <StructuralViewport3D modelId={activeModel} onSelectModel={setActiveModel} />
          </div>
        )}

        {workspaceMode === 'diagrams2d' && (
          <div className="poster-canvas h-full w-full overflow-hidden p-0 md:p-4">
            <div className="neo-card mx-auto flex h-full max-w-5xl flex-col overflow-hidden bg-white md:rounded-xl">
              <div className="flex items-center justify-between border-b-2 border-slate-900 bg-gradient-to-r from-[#0B1120] via-[#3730A3] to-[#0891B2] px-5 py-3 text-white">
                <div>
                  <h2 className="text-base font-extrabold text-white">
                    Interactive 2D Technical Diagrams
                  </h2>
                  <p className="text-xs text-sky-100">
                    Live engineering curves linked directly to curriculum formulas
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setWorkspaceMode('workbench')}
                  className="neo-btn inline-flex items-center gap-1.5 rounded-md bg-[#FFB703] px-3 py-1.5 text-xs font-bold text-slate-950"
                >
                  <Minimize2 className="h-3.5 w-3.5" />
                  Back to Hub
                </button>
              </div>
              <div className="flex-1 min-h-0">
                <TechnicalGraphs2D graphId={activeGraph} onSelectGraph={setActiveGraph} />
              </div>
            </div>
          </div>
        )}

        {workspaceMode === 'formulas' && (
          <SubjectClausesView
            initialCourse={selectedCourse}
            onOpen3D={(course, model) => {
              setSelectedCourse(course);
              setActiveModel(model);
              setInspectorTab('3d');
              setWorkspaceMode('workbench');
            }}
            onOpen2D={(course, graph) => {
              setSelectedCourse(course);
              setActiveGraph(graph);
              setInspectorTab('2d');
              setWorkspaceMode('workbench');
            }}
            onOpenScenarios={() => setWorkspaceMode('scenarios')}
            onBack={() => setWorkspaceMode('workbench')}
          />
        )}

        {workspaceMode === 'scenarios' && (
          <SequentialScenariosView
            onOpen3D={(course, model) => {
              setSelectedCourse(course);
              setActiveModel(model);
              setInspectorTab('3d');
              setWorkspaceMode('workbench');
            }}
            onOpen2D={(course, graph) => {
              setSelectedCourse(course);
              setActiveGraph(graph);
              setInspectorTab('2d');
              setWorkspaceMode('workbench');
            }}
            onOpenFormulas={(course) => {
              setSelectedCourse(course);
              setWorkspaceMode('formulas');
            }}
            onBack={() => setWorkspaceMode('workbench')}
          />
        )}

        {workspaceMode === 'paths' && (
          <div className="poster-canvas h-full overflow-y-auto px-6 py-8 panel-scroll">
            <div className="mx-auto max-w-6xl space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-slate-900 pb-4">
                <div>
                  <h2 className="text-3xl font-extrabold text-slate-950">
                    Four Cross-Course Learning Paths
                  </h2>
                  <p className="mt-1 text-sm font-medium text-slate-700">
                    How foundational mechanics evolve across four semesters into IS 456 & IS 800 design codes.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setWorkspaceMode('workbench')}
                  className="neo-btn rounded-md bg-[#0B1120] px-4 py-2 text-xs font-bold text-[#FFB703]"
                >
                  Open Network Workbench
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {LEARNING_PATHS.map((path) => (
                  <div
                    key={path.id}
                    className="neo-card flex flex-col justify-between rounded-xl overflow-hidden bg-white"
                  >
                    <div
                      className="border-b-2 border-slate-900 px-5 py-3 text-white"
                      style={{ backgroundColor: path.color }}
                    >
                      <div className="font-mono text-xs font-bold text-white/90">
                        {path.shortLabel}
                      </div>
                      <h3 className="mt-0.5 text-lg font-extrabold text-white">{path.title}</h3>
                    </div>

                    <div className="flex-1 p-5">
                      <p className="text-sm leading-relaxed text-slate-700">{path.insight}</p>

                      {/* Progression sequence */}
                      <div className="mt-4 flex flex-wrap items-center gap-1.5 font-mono text-xs">
                        {path.sequence.map((code, idx) => (
                          <span key={code} className="inline-flex items-center gap-1.5">
                            <span
                              className="font-extrabold"
                              style={{ color: COURSE_MAP[code].accentColor }}
                            >
                              {code}
                            </span>
                            {idx < path.sequence.length - 1 && (
                              <span className="text-slate-400">➔</span>
                            )}
                          </span>
                        ))}
                      </div>

                      {/* Formula chain */}
                      <div className="mt-3 rounded-lg border-[1.5px] border-slate-900 bg-amber-50/70 px-3 py-2 font-mono text-[11px] font-semibold text-slate-900">
                        {path.formulaChain.join('  →  ')}
                      </div>

                      <div className="mt-5 flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            handleSelectPath(path.id);
                            setInspectorTab('3d');
                            setWorkspaceMode('workbench');
                          }}
                          className="neo-btn rounded-md px-3.5 py-2 text-xs font-bold text-white"
                          style={{ backgroundColor: path.color }}
                        >
                          Explore in Network & 3D
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            handleSelectPath(path.id);
                            setActiveGraph(path.recommendedGraph);
                            setWorkspaceMode('diagrams2d');
                          }}
                          className="neo-btn rounded-md bg-white px-3.5 py-2 text-xs font-bold text-slate-900 hover:bg-slate-50"
                        >
                          Open 2D Diagram
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Compact Course Reference Table */}
              <div className="neo-card overflow-x-auto rounded-xl bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b-2 border-slate-900 bg-[#0B1120] text-white">
                    <tr>
                      <th className="px-4 py-3 font-bold">Code</th>
                      <th className="px-4 py-3 font-bold">Course Title</th>
                      <th className="px-4 py-3 font-bold">Semester</th>
                      <th className="px-4 py-3 font-bold">L-T-P-C</th>
                      <th className="px-4 py-3 font-bold">Design Code</th>
                      <th className="px-4 py-3 font-bold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {COURSES.map((c) => (
                      <tr key={c.code} className="hover:bg-amber-50/50">
                        <td className="px-4 py-3 font-mono font-extrabold" style={{ color: c.accentColor }}>
                          {c.code}
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-900">{c.title}</td>
                        <td className="px-4 py-3 text-slate-700">{c.semester}</td>
                        <td className="px-4 py-3 font-mono text-slate-800 tnum">{c.ltpc}</td>
                        <td className="px-4 py-3 font-mono font-semibold text-slate-700">
                          {c.codeStandard ?? '—'}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => {
                              handleSelectCourse(c.code);
                              setInspectorTab('3d');
                              setWorkspaceMode('workbench');
                            }}
                            className="font-bold hover:underline whitespace-nowrap"
                            style={{ color: c.accentColor }}
                          >
                            Inspect 3D
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
