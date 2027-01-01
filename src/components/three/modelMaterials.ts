import * as THREE from 'three';

export interface ModelBuildParams {
  /** Primary continuous parameter 0..100 (Load %, Angle %, Position %, Factor %) */
  param: number;
  /** Secondary discrete variant index (e.g., 0 = Cantilever/3-Hinged/Mode 1, 1 = Simply Supported/2-Hinged/Mode 2) */
  variant: number;
  /** Toggle cutaway / translucent shell / wireframe inspection */
  cutaway: boolean;
}

export interface BuiltModelHandle {
  group: THREE.Group;
  update: (params: ModelBuildParams) => void;
  defaultCamera: { pos: [number, number, number]; target: [number, number, number] };
  metrics: (params: ModelBuildParams) => { label: string; value: string }[];
  legend: { color: string; label: string }[];
}

/**
 * Maps normalized stress s in [-1, +1]:
 *   -1 (Compression) -> Crimson Red (#DC2626)
 *    0 (Neutral)     -> Emerald/Slate (#10B981)
 *   +1 (Tension)     -> Cerulean Blue (#0284C7)
 */
export function stressToColor(s: number, out = new THREE.Color()): THREE.Color {
  const t = THREE.MathUtils.clamp(s, -1, 1);
  if (t < 0) {
    // -1 red -> 0 emerald-cyan
    const u = t + 1; // 0..1
    out.setRGB(
      THREE.MathUtils.lerp(0.86, 0.14, u),
      THREE.MathUtils.lerp(0.15, 0.68, u),
      THREE.MathUtils.lerp(0.15, 0.56, u),
    );
  } else {
    // 0 emerald-cyan -> +1 blue
    const u = t; // 0..1
    out.setRGB(
      THREE.MathUtils.lerp(0.14, 0.02, u),
      THREE.MathUtils.lerp(0.68, 0.44, u),
      THREE.MathUtils.lerp(0.56, 0.88, u),
    );
  }
  return out;
}

export function createBrushedConcreteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#CBD2D9';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle aggregate speckle
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 2400; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 0.6 + rand() * 1.8;
    const v = 165 + Math.floor(rand() * 55);
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 4},0.35)`;
    ctx.fillRect(x, y, r, r);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createDraftingFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#E6ECF3';
  ctx.fillRect(0, 0, 512, 512);

  // Minor grid
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.06)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  // Major grid
  ctx.strokeStyle = 'rgba(3, 105, 161, 0.14)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}

export function createIBeamGeometry(
  length: number,
  depth: number,
  flangeWidth: number,
  flangeThick: number,
  webThick: number,
): THREE.ExtrudeGeometry {
  const hw = flangeWidth / 2;
  const hd = depth / 2;
  const ht = webThick / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hd);
  shape.lineTo(hw, -hd);
  shape.lineTo(hw, -hd + flangeThick);
  shape.lineTo(ht, -hd + flangeThick);
  shape.lineTo(ht, hd - flangeThick);
  shape.lineTo(hw, hd - flangeThick);
  shape.lineTo(hw, hd);
  shape.lineTo(-hw, hd);
  shape.lineTo(-hw, hd - flangeThick);
  shape.lineTo(-ht, hd - flangeThick);
  shape.lineTo(-ht, -hd + flangeThick);
  shape.lineTo(-hw, -hd + flangeThick);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
    steps: 1,
  });
  geo.center();
  return geo;
}

export function createForceArrow(
  length: number,
  color: number,
  headRadius = 0.09,
  shaftRadius = 0.032,
): THREE.Group {
  const arrow = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.35,
    metalness: 0.25,
  });
  const headLen = Math.min(length * 0.35, 0.28);
  const shaftLen = Math.max(0.05, length - headLen);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(shaftRadius, shaftRadius, shaftLen, 12),
    mat,
  );
  shaft.position.y = shaftLen / 2;
  shaft.castShadow = true;

  const head = new THREE.Mesh(
    new THREE.ConeGeometry(headRadius, headLen, 16),
    mat,
  );
  head.position.y = shaftLen + headLen / 2;
  head.castShadow = true;

  arrow.add(shaft, head);
  return arrow;
}

/** Connect two 3D points with a cylinder strut */
export function positionCylinderBetween(
  mesh: THREE.Mesh,
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  up = new THREE.Vector3(0, 1, 0),
) {
  const dir = new THREE.Vector3().subVectors(p2, p1);
  const len = dir.length();
  if (len < 1e-5) return;
  mesh.position.copy(p1).add(p2).multiplyScalar(0.5);
  mesh.scale.set(1, len, 1);
  mesh.quaternion.setFromUnitVectors(up, dir.normalize());
}

export function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        const std = m as THREE.MeshStandardMaterial;
        if (std.map) std.map.dispose();
        m.dispose();
      }
    }
  });
}
