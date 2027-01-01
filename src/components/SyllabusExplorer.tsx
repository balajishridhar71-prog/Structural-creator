import { ChevronDown, ChevronRight } from 'lucide-react';
import {
  COURSES,
  LEARNING_PATHS,
  type CourseCode,
  type CourseTopic,
  type LearningPathId,
} from '../data/curriculum';

interface SyllabusExplorerProps {
  selectedCourse: CourseCode;
  expandedCourses: Record<CourseCode, boolean>;
  activePath: LearningPathId;
  onSelectCourse: (code: CourseCode) => void;
  onToggleExpand: (code: CourseCode) => void;
  onSelectTopic: (code: CourseCode, topic: CourseTopic) => void;
}

export default function SyllabusExplorer({
  selectedCourse,
  expandedCourses,
  activePath,
  onSelectCourse,
  onToggleExpand,
  onSelectTopic,
}: SyllabusExplorerProps) {
  const activePathSpec =
    activePath === 'all' ? null : LEARNING_PATHS.find((p) => p.id === activePath) ?? null;

  return (
    <aside className="flex h-full flex-col border-r-2 border-slate-900 bg-[#FFFDF7] overflow-hidden">
      <div className="border-b-2 border-slate-900 bg-[#0B1120] px-4 py-3 text-white">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold tracking-tight text-white">Syllabus Explorer</h2>
          <span className="font-mono text-[10px] font-bold text-[#FFB703]">6 Courses</span>
        </div>
        <p className="mt-0.5 text-[11px] text-slate-300">
          CE25301 to CE3601 · Expand to inspect topics
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5 panel-scroll">
        {COURSES.map((course) => {
          const isSelected = selectedCourse === course.code;
          const isExpanded = Boolean(expandedCourses[course.code]);
          const inPath =
            activePath === 'all' || (activePathSpec?.sequence.includes(course.code) ?? false);

          return (
            <div
              key={course.code}
              className={`rounded-lg overflow-hidden transition-all ${
                isSelected ? 'neo-card-sm' : 'border-[1.5px] border-slate-900/25 hover:border-slate-900'
              } ${inPath ? '' : 'opacity-45'}`}
              style={{
                backgroundColor: isSelected ? '#FFFFFF' : '#FFFFFF',
              }}
            >
              {/* Colored Header Strip */}
              <div
                className="flex items-start gap-2 px-3 py-2.5 transition-colors"
                style={{
                  backgroundColor: isSelected ? course.accentColor : `${course.accentColor}14`,
                  borderBottom: isExpanded ? '1.5px solid #0f172a' : 'none',
                }}
              >
                <button
                  type="button"
                  onClick={() => onToggleExpand(course.code)}
                  className={`mt-0.5 rounded p-0.5 shrink-0 transition-colors ${
                    isSelected
                      ? 'text-white hover:bg-white/20'
                      : 'text-slate-700 hover:bg-black/10'
                  }`}
                  aria-expanded={isExpanded}
                  aria-label={`Toggle ${course.code} syllabus details`}
                >
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onSelectCourse(course.code)}
                  className="flex-1 text-left min-w-0 focus-visible:outline-2 focus-visible:outline-amber-300 rounded"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono text-xs font-extrabold tracking-tight"
                      style={{ color: isSelected ? '#FFFFFF' : course.accentColor }}
                    >
                      {course.code}
                    </span>
                    <span
                      className={`font-mono text-[10px] font-semibold tnum ${
                        isSelected ? 'text-white/90' : 'text-slate-600'
                      }`}
                    >
                      {course.ltpc}
                    </span>
                  </div>
                  <div
                    className={`mt-0.5 text-[12.5px] font-bold leading-snug ${
                      isSelected ? 'text-white' : 'text-slate-950'
                    }`}
                  >
                    {course.title}
                  </div>
                  <div
                    className={`mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] ${
                      isSelected ? 'text-white/85' : 'text-slate-600'
                    }`}
                  >
                    <span>{course.semester}</span>
                    {course.codeStandard && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono font-semibold">{course.codeStandard}</span>
                      </>
                    )}
                  </div>
                </button>
              </div>

              {/* Expanded Syllabus Content */}
              {isExpanded && (
                <div className="px-3.5 pb-3.5 pt-2.5 space-y-3 bg-[#FFFDF7]">
                  {/* Core Topics */}
                  <div>
                    <div
                      className="mb-1.5 text-[11px] font-extrabold"
                      style={{ color: course.accentColor }}
                    >
                      Core Concepts
                    </div>
                    <ul className="space-y-1">
                      {course.topics.map((topic) => (
                        <li key={topic.id}>
                          <button
                            type="button"
                            onClick={() => onSelectTopic(course.code, topic)}
                            className="w-full rounded-md border border-transparent px-2 py-1.5 text-left transition-all hover:border-slate-900 hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0369A1]"
                          >
                            <div className="text-[12px] font-bold text-slate-900 leading-snug">
                              {topic.title}
                            </div>
                            <div className="mt-0.5 text-[11px] text-slate-600 leading-snug">
                              {topic.detail}
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Governing Equations */}
                  <div>
                    <div className="mb-1 text-[11px] font-extrabold text-slate-900">
                      Key Equations
                    </div>
                    <div
                      className="space-y-1 rounded-md border-[1.5px] border-slate-900 px-2.5 py-2"
                      style={{ backgroundColor: `${course.accentColor}12` }}
                    >
                      {course.equations.map((eq) => (
                        <div key={eq.label} className="text-[10.5px] font-mono text-slate-800">
                          <span className="text-slate-600">{eq.label}: </span>
                          <span className="font-bold text-slate-950">{eq.expr}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Course Outcomes */}
                  <div>
                    <div className="mb-1 text-[11px] font-extrabold text-slate-900">
                      Outcomes
                    </div>
                    <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-700 leading-snug">
                      {course.outcomes.map((o) => (
                        <li key={o}>{o}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
