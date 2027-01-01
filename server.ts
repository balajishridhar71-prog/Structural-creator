import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getAiClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const CURRICULUM_SYSTEM_INSTRUCTION = `You are a Lead Structural Engineering Educator guiding civil engineering students through a four-semester curriculum flow:

1. CE25301 — Strength of Materials I (Semester 3 | 3-0-2-4): Stress-strain, Hooke's law, elastic constants, axial deformation, mild steel tension test, complex stress & Mohr's circle, SFD & BMD (cantilever, simply supported, overhanging), bending & shear stresses in beams (M/I = σ/y = E/R), deflection (Macaulay's, Area-moment, Conjugate beam), torsion, helical springs, pin-jointed plane trusses.
2. CE25401 — Strength of Materials II (Semester 4 | 3-0-0-3): Energy methods (Castigliano's, Maxwell's reciprocal, virtual work, unit load), indeterminate beams (propped cantilever, fixed, continuous, theorem of three moments), columns (Euler, Rankine-Gordon, eccentric loading), pressure vessels (thin/thick cylinders, spheres, shrinking), 3D stress & failure theories (Tresca, von Mises, Rankine), advanced bending (curved beams, Winkler-Bach, hooks).
3. CE3502 — Structural Analysis I (Semester 5 | 3-0-0-3): Analysis of determinate/indeterminate/space trusses, lack of fit & temperature, Slope Deflection Method (continuous beams, rigid frames), Moment Distribution Method (Hardy Cross stiffness, carry-over, frame sway), Flexibility Method (matrix), Stiffness Method (matrix equilibrium, continuous beams, frames).
4. CE3602 — Structural Analysis II (Semester 6 | 3-0-0-3): Influence Lines for determinate structures (moving loads, reactions, shear, moment, trusses), Influence Lines for indeterminate beams (Müller-Breslau), arches (three-hinged, two-hinged, fixed, parabolic, circular), suspension bridges & space trusses (cables, stiffening girders), approximate frame analysis (portal & cantilever methods).
5. CE25404 — Design of Reinforced Concrete Elements (Semester 6/7 | 3-0-0-3 | IS 456:2000): Working stress, ultimate load, Limit State Method, singly & doubly reinforced rectangular and flanged beams, slabs (one-way, two-way, continuous), staircases, columns (axial, uniaxial, biaxial bending), footings (isolated, combined, strap, raft), retaining structures.
6. CE3601 — Design of Steel Structural Elements (Semester 6/7 | 3-0-0-3 | IS 800:2007): Connections (bolted, welded, eccentric, HSFG bolts), tension & compression members (built-up, lacings, battens, column bases), beams (laterally supported/unsupported, plate girders), industrial structures (roof trusses, purlins, gantry girders), plastic analysis & design (plastic hinge, collapse load, continuous beams, portal frames).

Four Learning Paths:
- Path A (Beam Behavior & Flexure/Shear Flow): CE25301 -> CE25401 -> CE3502 -> CE3602 -> CE25404 & CE3601.
- Path B (Truss, Frame & Bridge Flow): CE25301 -> CE3502 -> CE3602 -> CE3601.
- Path C (Stress, Failure & Material Selection Flow): CE25301 -> CE25401 -> CE25404 & CE3601.
- Path D (Column & Foundation Load Paths): CE25301 -> CE25401 -> CE25404 & CE3601.

Response Rules:
- Always trace explicit engineering connections across courses using exact course codes (e.g., CE25301, CE3502, CE25404) and governing equations (in clear plain text / Unicode math symbols like σ, τ, θ, λ, M/I = σ/y, xu,max/d, Mp = fy·Zp).
- Mention relevant IS 456:2000 or IS 800:2007 principles accurately when discussing design courses.
- Structure answers concisely with short headings or crisp bullet points (target 160–280 words unless comparison tables or derivations genuinely require slightly more).
- Conclude with one practical takeaway suggesting which 3D model or 2D diagram in the hub best illustrates the answer.`;

interface AskRequestBody {
  question?: unknown;
  selectedCourse?: unknown;
  selectedPath?: unknown;
  activeView?: unknown;
  history?: unknown;
}

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

async function callGeminiWithRetry(promptText: string): Promise<string> {
  const ai = getAiClient();
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: promptText,
        system_instruction: CURRICULUM_SYSTEM_INSTRUCTION,
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const text = interaction.output_text?.trim();
      if (!text) {
        throw new Error('Empty response received from the language model.');
      }
      return text;
    } catch (err) {
      lastError = err;
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 600));
      }
    }
  }
  throw lastError;
}

const VALID_COURSES = new Set([
  'CE25301',
  'CE25401',
  'CE3502',
  'CE3602',
  'CE25404',
  'CE3601',
]);

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/gemini/ask', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as AskRequestBody;
    const question = typeof body.question === 'string' ? body.question.trim() : '';

    if (!question) {
      res.status(400).json({ error: 'Please enter a structural engineering question.' });
      return;
    }
    if (question.length > 1200) {
      res.status(400).json({ error: 'Question is too long (maximum 1,200 characters).' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'The AI tutor is not configured right now. Please ensure GEMINI_API_KEY is set in Settings > Secrets.',
      });
      return;
    }

    const selectedCourse =
      typeof body.selectedCourse === 'string' && VALID_COURSES.has(body.selectedCourse)
        ? body.selectedCourse
        : 'None';
    const selectedPath =
      typeof body.selectedPath === 'string' ? body.selectedPath.slice(0, 40) : 'all';
    const activeView =
      typeof body.activeView === 'string' ? body.activeView.slice(0, 40) : '3d';

    const rawHistory = Array.isArray(body.history) ? body.history : [];
    const safeHistory: ChatTurn[] = rawHistory
      .slice(-4)
      .filter(
        (item): item is ChatTurn =>
          typeof item === 'object' &&
          item !== null &&
          (item.role === 'user' || item.role === 'assistant') &&
          typeof item.text === 'string',
      )
      .map((item) => ({ role: item.role, text: item.text.slice(0, 600) }));

    const contextBlock = [
      `Active Hub Context: Selected Course = ${selectedCourse}, Active Learning Path = ${selectedPath}, Active Inspector View = ${activeView}.`,
      safeHistory.length > 0
        ? `Recent Conversation:\n${safeHistory
            .map((t) => `${t.role === 'user' ? 'Student' : 'Educator'}: ${t.text}`)
            .join('\n')}`
        : '',
      `Student Question: ${question}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const answer = await callGeminiWithRetry(contextBlock);
      const mentionedCourses = Array.from(VALID_COURSES).filter((code) =>
        answer.includes(code),
      );
      res.json({
        answer,
        mentionedCourses,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      const status =
        /API_KEY_INVALID|401/i.test(message)
          ? 401
          : /PERMISSION_DENIED|403/i.test(message)
            ? 403
            : /RESOURCE_EXHAUSTED|429/i.test(message)
              ? 429
              : 502;

      let clientMessage = 'Unable to reach the structural engineering tutor right now. Please try again.';
      if (status === 401 || status === 403) {
        clientMessage =
          'The API key could not be authorized. Please check your key in Settings > Secrets.';
      } else if (status === 429) {
        clientMessage =
          'Tutor quota reached. Please wait a moment and try again, or verify your billing-enabled key in Settings > Secrets.';
      }

      res.status(status).json({ error: clientMessage });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname);
    const publicDir = fs.existsSync(path.join(distDir, 'index.html'))
      ? distDir
      : path.resolve(__dirname, 'dist');
    app.use(express.static(publicDir));
    app.use((req: Request, res: Response, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(publicDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Structural Engineering Hub listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
