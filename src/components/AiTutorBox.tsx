import { useEffect, useRef, useState } from 'react';
import { Send, Loader2, Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import {
  STARTER_QUESTIONS,
  type CourseCode,
  type LearningPathId,
} from '../data/curriculum';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  mentionedCourses?: CourseCode[];
  isError?: boolean;
}

interface AiTutorBoxProps {
  selectedCourse: CourseCode;
  activePath: LearningPathId;
  activeView: string;
  onJumpToCourse: (code: CourseCode) => void;
  focusSignal: number;
}

/** Safe inline formatter (bold **...**, inline code `...`) without dangerouslySetInnerHTML */
function renderInline(line: string) {
  const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[10.5px] text-[#0369A1]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function FormattedAnswer({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-[12px] leading-relaxed text-slate-700">
      {lines.map((raw, i) => {
        const line = raw.trim();
        if (!line) return null;
        if (line.startsWith('### ') || line.startsWith('## ')) {
          return (
            <div key={i} className="pt-1 text-[12px] font-semibold text-slate-900 font-display">
              {renderInline(line.replace(/^#{2,3}\s+/, ''))}
            </div>
          );
        }
        if (line.startsWith('- ') || line.startsWith('* ')) {
          return (
            <div key={i} className="flex gap-1.5 pl-1">
              <span className="mt-1.5 h-1 w-1 rounded-full bg-slate-400 shrink-0" />
              <span>{renderInline(line.slice(2))}</span>
            </div>
          );
        }
        return <p key={i}>{renderInline(line)}</p>;
      })}
    </div>
  );
}

export default function AiTutorBox({
  selectedCourse,
  activePath,
  activeView,
  onJumpToCourse,
  focusSignal,
}: AiTutorBoxProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (focusSignal > 0) {
      setExpanded(true);
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [focusSignal]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendQuestion = async (rawQuestion: string) => {
    const q = rawQuestion.trim();
    if (!q || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: q,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);
    setExpanded(true);

    try {
      const res = await fetch('/api/gemini/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          selectedCourse,
          selectedPath: activePath,
          activeView,
          history: messages
            .filter((m) => !m.isError)
            .slice(-4)
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'assistant',
            text: data?.error || 'Could not reach the structural engineering tutor.',
            isError: true,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: String(data.answer ?? ''),
          mentionedCourses: Array.isArray(data.mentionedCourses)
            ? (data.mentionedCourses as CourseCode[])
            : [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: 'Network error while contacting the tutor. Please check your connection and try again.',
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`flex flex-col border-t-2 border-slate-900 bg-[#FFFDF7] transition-all ${
        expanded ? 'h-[310px]' : 'h-[195px]'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b-2 border-slate-900 bg-gradient-to-r from-[#0B1120] via-[#4F46E5] to-[#0F766E] px-3.5 py-2 text-white">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-extrabold tracking-tight whitespace-nowrap">
            Engineering Tutor
          </span>
          <span className="text-[11px] font-mono font-bold text-[#FFB703] truncate">
            {selectedCourse}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => setMessages([])}
              className="rounded p-1 text-sky-100 hover:bg-white/20 hover:text-white"
              title="Clear conversation"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="rounded p-1 text-sky-100 hover:bg-white/20 hover:text-white"
            title={expanded ? 'Compact panel' : 'Expand tutor panel'}
          >
            {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Conversation / Starter Prompts */}
      <div ref={scrollRef} className="poster-canvas flex-1 overflow-y-auto px-3.5 py-2.5 space-y-2.5 panel-scroll">
        {messages.length === 0 ? (
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium text-slate-600">
              Ask how equations, analysis methods, or IS codes connect across semesters:
            </p>
            <div className="flex flex-col gap-1.5">
              {STARTER_QUESTIONS.slice(0, expanded ? 4 : 2).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendQuestion(q)}
                  className="neo-card-sm rounded-md bg-white px-2.5 py-1.5 text-left text-[11px] font-medium text-slate-800 transition-transform hover:-translate-y-0.5 hover:bg-amber-50 hover:text-slate-950"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-lg px-3 py-2 ${
                msg.role === 'user'
                  ? 'ml-6 neo-card-sm bg-[#4F46E5] text-white text-[12px] font-medium'
                  : msg.isError
                    ? 'mr-2 neo-card-sm bg-rose-50 text-rose-900 text-[12px]'
                    : 'mr-2 neo-card-sm bg-white'
              }`}
            >
              {msg.role === 'user' ? (
                <span>{msg.text}</span>
              ) : msg.isError ? (
                <span>{msg.text}</span>
              ) : (
                <>
                  <FormattedAnswer text={msg.text} />
                  {msg.mentionedCourses && msg.mentionedCourses.length > 0 && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-slate-200 pt-1.5">
                      <span className="text-[10px] font-semibold text-slate-500">Inspect:</span>
                      {msg.mentionedCourses.map((code) => (
                        <button
                          key={code}
                          type="button"
                          onClick={() => onJumpToCourse(code)}
                          className="rounded border-[1.5px] border-slate-900 bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950 hover:bg-[#FFB703]"
                        >
                          {code}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          ))
        )}

        {loading && (
          <div className="flex items-center gap-2 text-[11px] font-semibold text-indigo-800 px-1">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#4F46E5]" />
            Synthesizing structural connections...
          </div>
        )}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion(input);
        }}
        className="flex items-center gap-2 border-t-2 border-slate-900 px-3 py-2 bg-white"
      >
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about Macaulay’s, Euler, Slope Deflection, IS 456..."
          className="flex-1 rounded-md border-[1.5px] border-slate-900 bg-[#FFFDF7] px-2.5 py-1.5 text-xs font-medium text-slate-950 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="neo-btn inline-flex h-8 w-9 items-center justify-center rounded-md bg-gradient-to-r from-[#FFB703] to-[#FF6B1A] text-slate-950 disabled:cursor-not-allowed disabled:opacity-45 shrink-0"
          aria-label="Send question"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}
