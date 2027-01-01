import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw, Eye } from 'lucide-react';
import { ALL_MODELS, type Model3DId } from '../../data/curriculum';
import {
  type BuiltModelHandle,
  createDraftingFloorTexture,
  disposeObject3D,
} from './modelMaterials';
import { buildBeamFEA, buildEulerColumn, buildMohr3D, buildThickCylinder } from './buildersMechanics';
import { buildArch3H2H, buildPortalFrame, buildSpaceTruss, buildSuspensionBridge } from './buildersAnalysis';
import {
  buildBoltedGusset,
  buildIsolatedFooting,
  buildPlasticHinge,
  buildRCBeam,
  buildRoofTruss,
} from './buildersDesign';

interface ModelControlMeta {
  paramLabel: string;
  paramUnit: string;
  defaultParam: number;
  variants?: [string, string];
  cutawayLabel: string;
}

const MODEL_META: Record<Model3DId, ModelControlMeta> = {
  beam_fea: {
    paramLabel: 'Applied Load P',
    paramUnit: '%',
    defaultParam: 62,
    variants: ['Cantilever', 'Simply Supported'],
    cutawayLabel: 'Wireframe',
  },
  mohr_3d: {
    paramLabel: 'Rotation Plane θ',
    paramUnit: '° (scaled)',
    defaultParam: 32,
    variants: ['Tension / Comp.', 'High Shear'],
    cutawayLabel: 'Translucent',
  },
  euler_column: {
    paramLabel: 'Load Ratio P / Pcr',
    paramUnit: '%',
    defaultParam: 70,
    variants: ['Mode 1 (Bow)', 'Mode 2 (S-Curve)'],
    cutawayLabel: 'Wireframe',
  },
  thick_cylinder: {
    paramLabel: 'Internal Pressure p',
    paramUnit: '%',
    defaultParam: 65,
    variants: ['k = 2.05', 'k = 2.40'],
    cutawayLabel: 'Wireframe',
  },
  space_truss: {
    paramLabel: 'Mid-Span Load',
    paramUnit: '%',
    defaultParam: 60,
    variants: ['Standard', 'Reversed Diag.'],
    cutawayLabel: 'Wireframe',
  },
  portal_frame: {
    paramLabel: 'Load Intensity',
    paramUnit: '%',
    defaultParam: 68,
    variants: ['Lateral Sway', 'Gravity Only'],
    cutawayLabel: 'Wireframe',
  },
  suspension_bridge: {
    paramLabel: 'Vehicle Position',
    paramUnit: '% span',
    defaultParam: 45,
    cutawayLabel: 'Wireframe',
  },
  arch_3h_2h: {
    paramLabel: 'Point Load Position',
    paramUnit: '% span',
    defaultParam: 50,
    variants: ['3-Hinged', '2-Hinged'],
    cutawayLabel: 'Wireframe',
  },
  rc_beam: {
    paramLabel: 'Neutral Axis xu / d',
    paramUnit: '%',
    defaultParam: 58,
    variants: ['Under-Reinf.', 'Over-Reinf.'],
    cutawayLabel: 'Cutaway',
  },
  isolated_footing: {
    paramLabel: 'Column Load Pu',
    paramUnit: '%',
    defaultParam: 62,
    variants: ['Uniform Soil', 'Eccentric'],
    cutawayLabel: 'Cutaway',
  },
  bolted_gusset: {
    paramLabel: 'Exploded View',
    paramUnit: '%',
    defaultParam: 15,
    variants: ['Bolt 4.6', 'HSFG 10.9'],
    cutawayLabel: 'Wireframe',
  },
  roof_truss: {
    paramLabel: 'Wind Load Intensity',
    paramUnit: '%',
    defaultParam: 60,
    variants: ['Wind Suction', 'Gravity DL+LL'],
    cutawayLabel: 'Wireframe',
  },
  plastic_hinge: {
    paramLabel: 'Load Factor λ',
    paramUnit: '%',
    defaultParam: 76,
    variants: ['One Span', 'Symmetric'],
    cutawayLabel: 'Wireframe',
  },
};

function createModel(id: Model3DId): BuiltModelHandle {
  switch (id) {
    case 'beam_fea':
      return buildBeamFEA();
    case 'mohr_3d':
      return buildMohr3D();
    case 'euler_column':
      return buildEulerColumn();
    case 'thick_cylinder':
      return buildThickCylinder();
    case 'space_truss':
      return buildSpaceTruss();
    case 'portal_frame':
      return buildPortalFrame();
    case 'suspension_bridge':
      return buildSuspensionBridge();
    case 'arch_3h_2h':
      return buildArch3H2H();
    case 'rc_beam':
      return buildRCBeam();
    case 'isolated_footing':
      return buildIsolatedFooting();
    case 'bolted_gusset':
      return buildBoltedGusset();
    case 'roof_truss':
      return buildRoofTruss();
    case 'plastic_hinge':
      return buildPlasticHinge();
  }
}

interface StructuralViewport3DProps {
  modelId: Model3DId;
  onSelectModel: (id: Model3DId) => void;
  compact?: boolean;
}

export default function StructuralViewport3D({
  modelId,
  onSelectModel,
  compact = false,
}: StructuralViewport3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [param, setParam] = useState<number>(MODEL_META[modelId].defaultParam);
  const [variant, setVariant] = useState<number>(0);
  const [cutaway, setCutaway] = useState<boolean>(false);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [modelVersion, setModelVersion] = useState<number>(0);

  const meta = MODEL_META[modelId];
  const modelInfo = useMemo(
    () => ALL_MODELS.find((m) => m.id === modelId) ?? ALL_MODELS[0],
    [modelId],
  );

  // Refs to interact with persistent Three.js instance without re-mounting WebGL context
  const handleRef = useRef<BuiltModelHandle | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const stateRef = useRef({ param, variant, cutaway });

  useEffect(() => {
    stateRef.current = { param, variant, cutaway };
  }, [param, variant, cutaway]);

  // Initialize Three.js Studio once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const paramKey = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(paramKey));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL is unavailable in this browser environment.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const w = Math.max(container.clientWidth, 240);
    const h = Math.max(container.clientHeight, 220);
    renderer.setSize(w, h);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdbeafe);
    scene.fog = new THREE.Fog(0xdbeafe, 15, 34);
    sceneRef.current = scene;

    // Studio RoomEnvironment reflection map
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Balanced 3-point warm/cool studio lighting
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0xcbd5e1, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.0);
    keyLight.position.set(7, 10, 6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -6.5;
    keyLight.shadow.camera.right = 6.5;
    keyLight.shadow.camera.top = 6.5;
    keyLight.shadow.camera.bottom = -6.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.85);
    rimLight.position.set(-7, 5, -6);
    scene.add(rimLight);

    // Drafting floor with procedural grid texture
    const floorTex = createDraftingFloorTexture();
    floorTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 36),
      new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.92,
        metalness: 0.02,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.01;
    floor.receiveShadow = true;
    scene.add(floor);

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
    camera.position.set(4.2, 3.4, 5.8);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.minDistance = 2.4;
    controls.maxDistance = 16;
    controls.target.set(0, 1.2, 0);
    controlsRef.current = controls;

    // On-demand render scheduler paced on software WebGL
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const st = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };
    requestRenderRef.current = requestRender;

    controls.addEventListener('change', requestRender);

    const resizeObserver = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width < 10 || rect.height < 10) return;
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, rect.height);
      requestRender();
    });
    resizeObserver.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      if (handleRef.current) {
        scene.remove(handleRef.current.group);
        disposeObject3D(handleRef.current.group);
        handleRef.current = null;
      }
      disposeObject3D(floor);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Swap 3D model when modelId changes
  useEffect(() => {
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!scene || !camera || !controls) return;

    if (handleRef.current) {
      scene.remove(handleRef.current.group);
      disposeObject3D(handleRef.current.group);
    }

    const nextParam = MODEL_META[modelId].defaultParam;
    setParam(nextParam);
    setVariant(0);
    setCutaway(false);

    const handle = createModel(modelId);
    handleRef.current = handle;
    handle.update({ param: nextParam, variant: 0, cutaway: false });
    scene.add(handle.group);

    camera.position.set(...handle.defaultCamera.pos);
    controls.target.set(...handle.defaultCamera.target);
    controls.update();
    setModelVersion((v) => v + 1);
    requestRenderRef.current?.();
  }, [modelId]);

  // Update active model parameters without rebuilding scene
  useEffect(() => {
    if (!handleRef.current) return;
    handleRef.current.update({ param, variant, cutaway });
    requestRenderRef.current?.();
  }, [param, variant, cutaway]);

  const handleResetView = () => {
    const h = handleRef.current;
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!h || !cam || !ctrl) return;
    cam.position.set(...h.defaultCamera.pos);
    ctrl.target.set(...h.defaultCamera.target);
    ctrl.update();
    requestRenderRef.current?.();
  };

  const liveMetrics = useMemo(
    () => handleRef.current?.metrics({ param, variant, cutaway }) ?? [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [modelVersion, param, variant, cutaway],
  );
  const legend = useMemo(
    () => handleRef.current?.legend ?? [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [modelVersion],
  );

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#DBEAFE]">
      {/* Isolated WebGL mount container */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing" />

      {webglError && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#DBEAFE] p-6 text-center text-sm text-slate-700">
          {webglError}
        </div>
      )}

      {/* Minimal top overlay — solid/translucent rgba (no backdrop-blur over WebGL) */}
      <div className="pointer-events-none relative z-10 flex items-start justify-between gap-3 p-3">
        <div className="neo-card-sm pointer-events-auto rounded-lg bg-[#FFFDF7] px-3 py-2">
          <div className="flex items-center gap-2 text-[11px] font-bold text-slate-600 font-mono">
            <span className="text-[#4F46E5]">{modelInfo.course}</span>
            <span aria-hidden="true">·</span>
            <span className="font-sans text-slate-900">{modelInfo.label}</span>
          </div>
          {liveMetrics.length > 0 && (
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] font-mono text-slate-700 tnum">
              {liveMetrics.map((m) => (
                <span key={m.label}>
                  <span className="text-slate-500">{m.label}: </span>
                  <span className="font-bold text-slate-950">{m.value}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleResetView}
          className="neo-btn pointer-events-auto inline-flex items-center gap-1.5 rounded-lg bg-[#FFFDF7] px-2.5 py-1.5 text-xs font-bold text-slate-900 hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-[#0369A1] whitespace-nowrap shrink-0"
          title="Reset 3D camera view"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* Color Legend (bottom-left cleanly above dock) */}
      {legend.length > 0 && !compact && (
        <div
          className={`neo-card-sm pointer-events-none absolute left-3 z-10 hidden sm:flex flex-col gap-1 rounded-md bg-[#FFFDF7] px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 transition-all ${
            dockOpen ? 'bottom-[82px]' : 'bottom-10'
          }`}
        >
          {legend.map((item) => (
            <div key={item.label} className="flex items-center gap-1.5 whitespace-nowrap">
              <span
                className="inline-block h-2.5 w-2.5 rounded-sm border border-slate-900 shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col items-center px-3 pb-2.5">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className="neo-card-sm pointer-events-auto mb-1 inline-flex items-center gap-1 rounded-md bg-[#0B1120] px-2.5 py-0.5 text-[11px] font-bold text-[#FFB703] hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-[#0369A1] whitespace-nowrap"
        >
          {dockOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />}
          {dockOpen ? 'Hide controls' : 'Show controls'}
        </button>

        {dockOpen && (
          <div className="neo-card pointer-events-auto w-full max-w-[680px] rounded-lg bg-[#FFFDF7] px-3 py-2.5">
            <div className={`flex flex-wrap items-center gap-3 ${compact ? 'text-[11px]' : 'text-xs'}`}>
              {/* Model Selector */}
              <div className="flex items-center gap-1.5 min-w-0">
                <label htmlFor="model-select-3d" className="text-[11px] font-bold text-slate-700 whitespace-nowrap">
                  Model
                </label>
                <select
                  id="model-select-3d"
                  value={modelId}
                  onChange={(e) => onSelectModel(e.target.value as Model3DId)}
                  className="max-w-[165px] truncate rounded-md border-[1.5px] border-slate-900 bg-white px-2 py-1 text-[11px] font-bold text-slate-900 focus-visible:outline-2 focus-visible:outline-[#0369A1]"
                >
                  {ALL_MODELS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.course}: {m.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Continuous Engineering Parameter Slider */}
              <div className="flex flex-1 items-center gap-2 min-w-[160px]">
                <label htmlFor="param-slider-3d" className="text-[11px] font-semibold text-slate-700 whitespace-nowrap">
                  {meta.paramLabel}:{' '}
                  <span className="font-mono font-extrabold text-slate-950 tnum">
                    {param}
                    {meta.paramUnit.startsWith('%') ? '%' : ` ${meta.paramUnit}`}
                  </span>
                </label>
                <input
                  id="param-slider-3d"
                  type="range"
                  min={0}
                  max={100}
                  value={param}
                  onChange={(e) => setParam(Number(e.target.value))}
                  className="eng-slider flex-1"
                />
              </div>

              {/* Variant segmented buttons + Cutaway/Wireframe toggle */}
              <div className="flex items-center gap-1.5 shrink-0">
                {meta.variants && (
                  <div className="flex items-center rounded-md bg-white p-0.5 border-[1.5px] border-slate-900">
                    {meta.variants.map((lbl, idx) => (
                      <button
                        key={lbl}
                        type="button"
                        onClick={() => setVariant(idx)}
                        className={`rounded px-2 py-1 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 ${
                          variant === idx
                            ? 'bg-[#0B1120] text-[#FFB703]'
                            : 'text-slate-700 hover:text-slate-950'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setCutaway((c) => !c)}
                  className={`inline-flex items-center gap-1 rounded-md border-[1.5px] border-slate-900 px-2 py-1 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 ${
                    cutaway
                      ? 'bg-[#FFB703] text-slate-950'
                      : 'bg-white text-slate-800 hover:bg-amber-50'
                  }`}
                >
                  <Eye className="h-3 w-3" />
                  {meta.cutawayLabel}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
