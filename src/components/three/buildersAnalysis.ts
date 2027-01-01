import * as THREE from 'three';
import {
  type BuiltModelHandle,
  type ModelBuildParams,
  createForceArrow,
  positionCylinderBetween,
} from './modelMaterials';

/** CE3502 — 3D Pin-Jointed Space Truss (Tension / Compression Color-Coded) */
export function buildSpaceTruss(): BuiltModelHandle {
  const group = new THREE.Group();
  const bays = 4;
  const bayLen = 1.4;
  const depth = 1.3;
  const height = 1.15;
  const startX = -(bays * bayLen) / 2;

  const nodePositions: THREE.Vector3[] = [];
  const nodeMeshes: THREE.Mesh[] = [];
  const nodeMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.28,
    metalness: 0.85,
  });
  const nodeGeo = new THREE.SphereGeometry(0.11, 18, 16);

  // Bottom grid nodes (2 rows x bays+1)
  const idx = (layer: number, ix: number, iz: number) => {
    const key = `${layer}_${ix}_${iz}`;
    return keyMap.get(key)!;
  };
  const keyMap = new Map<string, number>();

  const addNode = (key: string, x: number, y: number, z: number) => {
    keyMap.set(key, nodePositions.length);
    const v = new THREE.Vector3(x, y, z);
    nodePositions.push(v);
    const m = new THREE.Mesh(nodeGeo, nodeMat);
    m.position.copy(v);
    m.castShadow = true;
    group.add(m);
    nodeMeshes.push(m);
  };

  for (let i = 0; i <= bays; i++) {
    const x = startX + i * bayLen;
    addNode(`0_${i}_0`, x, 0.9, -depth / 2);
    addNode(`0_${i}_1`, x, 0.9, depth / 2);
  }
  for (let i = 0; i < bays; i++) {
    const x = startX + (i + 0.5) * bayLen;
    addNode(`1_${i}_0`, x, 0.9 + height, 0);
  }

  interface Member {
    a: number;
    b: number;
    kind: 'top' | 'bot' | 'diag' | 'trans';
    mesh: THREE.Mesh;
    mat: THREE.MeshStandardMaterial;
  }
  const members: Member[] = [];
  const cylGeo = new THREE.CylinderGeometry(0.048, 0.048, 1, 12);

  const addMember = (k1: string, k2: string, kind: Member['kind']) => {
    const color = kind === 'top' ? 0xdc2626 : kind === 'bot' ? 0x0284c7 : 0x059669;
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.55 });
    const mesh = new THREE.Mesh(cylGeo, mat);
    mesh.castShadow = true;
    group.add(mesh);
    members.push({ a: keyMap.get(k1)!, b: keyMap.get(k2)!, kind, mesh, mat });
  };

  // Bottom chords & transverse ties
  for (let i = 0; i < bays; i++) {
    addMember(`0_${i}_0`, `0_${i + 1}_0`, 'bot');
    addMember(`0_${i}_1`, `0_${i + 1}_1`, 'bot');
    addMember(`0_${i}_0`, `0_${i}_1`, 'trans');
  }
  addMember(`0_${bays}_0`, `0_${bays}_1`, 'trans');

  // Top chord ridge
  for (let i = 0; i < bays - 1; i++) {
    addMember(`1_${i}_0`, `1_${i + 1}_0`, 'top');
  }
  // Pyramidal diagonals
  for (let i = 0; i < bays; i++) {
    addMember(`1_${i}_0`, `0_${i}_0`, 'diag');
    addMember(`1_${i}_0`, `0_${i}_1`, 'diag');
    addMember(`1_${i}_0`, `0_${i + 1}_0`, 'diag');
    addMember(`1_${i}_0`, `0_${i + 1}_1`, 'diag');
  }

  // Support pedestals at ends
  const pedMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6, metalness: 0.3 });
  [0, bays].forEach((i) => {
    const x = startX + i * bayLen;
    [-depth / 2, depth / 2].forEach((z) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.85, 0.45), pedMat);
      p.position.set(x, 0.425, z);
      p.castShadow = true;
      p.receiveShadow = true;
      group.add(p);
    });
  });

  // Load arrow at crown
  const loadArrow = createForceArrow(0.9, 0xd97706, 0.12, 0.042);
  loadArrow.rotation.z = Math.PI;
  group.add(loadArrow);

  const displaced = nodePositions.map((p) => p.clone());
  const baseIdxCheck = idx; // keep reference clean
  void baseIdxCheck;

  const update = ({ param, variant, cutaway }: ModelBuildParams) => {
    const loadFrac = param / 100;
    const maxDefl = 0.42 * loadFrac;
    const span = bays * bayLen;

    nodePositions.forEach((p, k) => {
      const u = THREE.MathUtils.clamp((p.x - startX) / span, 0, 1);
      const sag = maxDefl * Math.sin(Math.PI * u);
      displaced[k].set(p.x, p.y - sag, p.z);
      nodeMeshes[k].position.copy(displaced[k]);
    });

    members.forEach((m) => {
      positionCylinderBetween(m.mesh, displaced[m.a], displaced[m.b]);
      m.mat.wireframe = cutaway;
      const isDiagComp = m.a > m.b;
      if (variant === 1 && m.kind === 'diag') {
        m.mat.color.setHex(isDiagComp ? 0x0284c7 : 0xdc2626);
      } else if (m.kind === 'top') {
        m.mat.color.setHex(0xdc2626);
      } else if (m.kind === 'bot') {
        m.mat.color.setHex(0x0284c7);
      } else {
        m.mat.color.setHex(0x059669);
      }
    });

    loadArrow.position.set(0, 0.9 + height - maxDefl + 1.02, 0);
    loadArrow.scale.setScalar(0.75 + 0.35 * loadFrac);
  };

  return {
    group,
    update,
    defaultCamera: { pos: [4.6, 3.8, 5.8], target: [0, 1.3, 0] },
    metrics: ({ param }) => {
      const P = Math.round(25 + param * 1.25);
      const topComp = (P * 1.42).toFixed(0);
      const botTens = (P * 1.31).toFixed(0);
      return [
        { label: 'Point Load P', value: `${P} kN` },
        { label: 'Peak Comp.', value: `−${topComp} kN` },
        { label: 'Peak Tens.', value: `+${botTens} kN` },
      ];
    },
    legend: [
      { color: '#DC2626', label: 'Compression Chord' },
      { color: '#0284C7', label: 'Tension Chord' },
      { color: '#059669', label: 'Web Diagonals' },
    ],
  };
}

/** CE3502 — 3D Deflected Portal Frame with Sidesway & Joint Rotations */
export function buildPortalFrame(): BuiltModelHandle {
  const group = new THREE.Group();
  const H = 3.2;
  const span = 4.6;

  const baseMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65, metalness: 0.3 });
  [-span / 2, span / 2].forEach((x) => {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.24, 0.95), baseMat);
    pad.position.set(x, 0.12, 0);
    pad.receiveShadow = true;
    group.add(pad);
  });

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.3, metalness: 0.68 });
  const ghostMat = new THREE.LineBasicMaterial({ color: 0x94a3b8 });
  const ghostPts = [
    new THREE.Vector3(-span / 2, 0.24, 0),
    new THREE.Vector3(-span / 2, H + 0.24, 0),
    new THREE.Vector3(span / 2, H + 0.24, 0),
    new THREE.Vector3(span / 2, 0.24, 0),
  ];
  group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(ghostPts), ghostMat));

  // Tube meshes rebuilt cleanly on update
  let frameTube: THREE.Mesh | null = null;
  const jointMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35, metalness: 0.4 });
  const jointL = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 12, 24, Math.PI * 1.15), jointMat);
  const jointR = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 12, 24, Math.PI * 1.15), jointMat);
  group.add(jointL, jointR);

  const lateralArrow = createForceArrow(1.05, 0xdc2626, 0.12, 0.042);
  lateralArrow.rotation.z = -Math.PI / 2;
  group.add(lateralArrow);

  const gravityArrow = createForceArrow(0.95, 0xd97706, 0.11, 0.038);
  gravityArrow.rotation.z = Math.PI;
  group.add(gravityArrow);

  const update = ({ param, variant, cutaway }: ModelBuildParams) => {
    const sway = (variant === 1 ? 0.18 : 0.72) * (param / 100);
    const sag = (variant === 1 ? 0.56 : 0.28) * (param / 100);
    const pts: THREE.Vector3[] = [];
    const n = 16;
    // Left column (fixed-base S-curve)
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const sx = -span / 2 + sway * (3 * t * t - 2 * t * t * t);
      pts.push(new THREE.Vector3(sx, 0.24 + t * H, 0));
    }
    // Top beam (double curvature + sag)
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const bx = -span / 2 + sway + t * span;
      const by = 0.24 + H - sag * Math.sin(Math.PI * t);
      pts.push(new THREE.Vector3(bx, by, 0));
    }
    // Right column
    for (let i = 1; i <= n; i++) {
      const t = 1 - i / n;
      const rx = span / 2 + sway * (3 * t * t - 2 * t * t * t);
      pts.push(new THREE.Vector3(rx, 0.24 + t * H, 0));
    }

    const curve = new THREE.CatmullRomCurve3(pts);
    const newGeo = new THREE.TubeGeometry(curve, 72, 0.11, 14, false);
    if (frameTube) {
      group.remove(frameTube);
      frameTube.geometry.dispose();
    }
    frameMat.wireframe = cutaway;
    frameTube = new THREE.Mesh(newGeo, frameMat);
    frameTube.castShadow = true;
    group.add(frameTube);

    jointL.position.set(-span / 2 + sway, 0.24 + H, 0.14);
    jointR.position.set(span / 2 + sway, 0.24 + H, 0.14);
    lateralArrow.position.set(-span / 2 + sway - 1.15, 0.24 + H, 0);
    lateralArrow.visible = variant === 0;
    gravityArrow.position.set(sway, 0.24 + H - sag + 1.08, 0);
  };

  return {
    group,
    update,
    defaultCamera: { pos: [3.2, 3.0, 6.2], target: [0, 1.8, 0] },
    metrics: ({ param, variant }) => {
      const swayMm = Math.round((variant === 1 ? 6 : 38) * (param / 100));
      const mFixed = Math.round((variant === 1 ? 145 : 92) * (param / 100));
      return [
        { label: 'Mode', value: variant === 1 ? 'Gravity Load' : 'Lateral Sway' },
        { label: 'Drift Δ', value: `${swayMm} mm` },
        { label: 'Joint Moment', value: `${mFixed} kN·m` },
      ];
    },
    legend: [
      { color: '#1D4ED8', label: 'Deformed Frame' },
      { color: '#D97706', label: 'Joint Rotation θ' },
      { color: '#DC2626', label: 'Lateral Shear V' },
    ],
  };
}

/** CE3602 — 3D Suspension Bridge with Catenary Cables, Hangers & Moving Load */
export function buildSuspensionBridge(): BuiltModelHandle {
  const group = new THREE.Group();
  const L = 7.2;
  const deckY = 1.15;
  const towerX = 2.15;
  const towerH = 3.25;
  const anchorX = 3.7;
  const cableZ = 0.72;

  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.72 });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.55, metalness: 0.35 });
  const cableMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.25, metalness: 0.85 });
  const hangerMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35, metalness: 0.7 });

  // Deck stiffening girder
  const deck = new THREE.Mesh(new THREE.BoxGeometry(L, 0.22, 1.38), deckMat);
  deck.position.y = deckY;
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  // Edge stiffening trusses
  [-0.68, 0.68].forEach((z) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(L, 0.34, 0.06), steelMat);
    rail.position.set(0, deckY + 0.12, z);
    group.add(rail);
  });

  // Twin H-pylon towers
  [-towerX, towerX].forEach((x) => {
    [-cableZ, cableZ].forEach((z) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, towerH, 0.24), steelMat);
      leg.position.set(x, towerH / 2, z);
      leg.castShadow = true;
      group.add(leg);
    });
    const cross1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, cableZ * 2), steelMat);
    cross1.position.set(x, towerH - 0.18, 0);
    const cross2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, cableZ * 2), steelMat);
    cross2.position.set(x, towerH * 0.62, 0);
    group.add(cross1, cross2);
  });

  // Anchor blocks
  const ancMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.82, metalness: 0.08 });
  [-anchorX, anchorX].forEach((x) => {
    const blk = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.65, 1.85), ancMat);
    blk.position.set(x, 0.325, 0);
    blk.receiveShadow = true;
    blk.castShadow = true;
    group.add(blk);
  });

  // Main parabolic catenary cables & vertical hangers
  const sag = 1.6;
  const cableY = (x: number) => {
    const ax = Math.abs(x);
    if (ax <= towerX) {
      const u = x / towerX;
      return towerH - sag * (1 - u * u);
    }
    const u = (ax - towerX) / (anchorX - towerX);
    return THREE.MathUtils.lerp(towerH, 0.65, u);
  };

  [-cableZ, cableZ].forEach((z) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 40; i++) {
      const x = THREE.MathUtils.lerp(-anchorX, anchorX, i / 40);
      pts.push(new THREE.Vector3(x, cableY(x), z));
    }
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 56, 0.055, 10, false),
      cableMat,
    );
    tube.castShadow = true;
    group.add(tube);

    // Hangers in main span & side spans
    for (let x = -towerX + 0.42; x <= towerX - 0.42; x += 0.48) {
      const top = cableY(x);
      const len = top - deckY;
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, len, 8), hangerMat);
      h.position.set(x, deckY + len / 2, z);
      group.add(h);
    }
  });

  // Moving truck / concentrated load
  const truckGroup = new THREE.Group();
  const truckBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.34, 0.56),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.38, metalness: 0.25 }),
  );
  truckBody.position.y = 0.28;
  truckBody.castShadow = true;
  const loadArrow = createForceArrow(0.75, 0xdc2626, 0.1, 0.035);
  loadArrow.rotation.z = Math.PI;
  loadArrow.position.set(0, 1.25, 0);
  truckGroup.add(truckBody, loadArrow);
  truckGroup.position.y = deckY + 0.11;
  group.add(truckGroup);

  const update = ({ param, cutaway }: ModelBuildParams) => {
    const x = THREE.MathUtils.lerp(-L / 2 + 0.45, L / 2 - 0.45, param / 100);
    truckGroup.position.x = x;
    deckMat.wireframe = cutaway;
  };

  return {
    group,
    update,
    defaultCamera: { pos: [4.8, 3.6, 6.8], target: [0, 1.5, 0] },
    metrics: ({ param }) => {
      const xRatio = param / 100;
      const H = (220 + 90 * Math.sin(Math.PI * xRatio)).toFixed(0);
      const Tmax = (Number(H) * 1.18).toFixed(0);
      return [
        { label: 'Load x/L', value: `${(xRatio).toFixed(2)}` },
        { label: 'Horiz. Tension H', value: `${H} kN` },
        { label: 'Peak Cable Tmax', value: `${Tmax} kN` },
      ];
    },
    legend: [
      { color: '#0284C7', label: 'Main Cable Tension' },
      { color: '#D97706', label: 'Moving Live Load' },
      { color: '#334155', label: 'Stiffening Girder' },
    ],
  };
}

/** CE3602 — 3D 3-Hinged vs 2-Hinged Parabolic Arch with Thrust Vectors */
export function buildArch3H2H(): BuiltModelHandle {
  const group = new THREE.Group();
  const L = 5.8;
  const rise = 2.0;

  const ribPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    const x = -L / 2 + u * L;
    const y = 0.25 + rise * (1 - Math.pow((2 * u - 1), 2));
    ribPts.push(new THREE.Vector3(x, y, 0));
  }
  const ribCurve = new THREE.CatmullRomCurve3(ribPts);
  const ribMat = new THREE.MeshStandardMaterial({ color: 0x4338ca, roughness: 0.35, metalness: 0.62 });
  const rib = new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 56, 0.16, 16, false), ribMat);
  rib.castShadow = true;
  group.add(rib);

  // Horizontal roadway deck & vertical spandrel columns
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.6, metalness: 0.25 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(L + 0.5, 0.16, 1.3), deckMat);
  deck.position.y = rise + 0.58;
  deck.castShadow = true;
  group.add(deck);

  for (let i = 1; i < 10; i++) {
    const u = i / 10;
    const x = -L / 2 + u * L;
    const yArch = 0.25 + rise * (1 - Math.pow(2 * u - 1, 2));
    const h = rise + 0.5 - yArch;
    if (h > 0.08) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, h, 10), deckMat);
      col.position.set(x, yArch + h / 2, 0);
      group.add(col);
    }
  }

  // Abutments & springer hinges
  const hingeMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.85 });
  const abutMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72, metalness: 0.2 });
  [-L / 2, L / 2].forEach((x) => {
    const abut = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.35, 1.45), abutMat);
    abut.position.set(x, 0.175, 0);
    abut.receiveShadow = true;
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.5, 18), hingeMat);
    pin.rotation.x = Math.PI / 2;
    pin.position.set(x, 0.28, 0);
    group.add(abut, pin);
  });

  // Crown hinge (visible only in 3-hinged mode)
  const crownHinge = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.56, 20), hingeMat);
  crownHinge.rotation.x = Math.PI / 2;
  crownHinge.position.set(0, 0.25 + rise, 0);
  group.add(crownHinge);

  // Thrust vectors H at abutments
  const thrustL = createForceArrow(1.05, 0xdc2626, 0.12, 0.042);
  thrustL.rotation.z = -Math.PI / 2;
  thrustL.position.set(-L / 2 - 1.12, 0.28, 0);
  const thrustR = createForceArrow(1.05, 0xdc2626, 0.12, 0.042);
  thrustR.rotation.z = Math.PI / 2;
  thrustR.position.set(L / 2 + 1.12, 0.28, 0);
  group.add(thrustL, thrustR);

  const loadArrow = createForceArrow(0.85, 0xd97706, 0.11, 0.04);
  loadArrow.rotation.z = Math.PI;
  group.add(loadArrow);

  const update = ({ param, variant, cutaway }: ModelBuildParams) => {
    const is3H = variant === 0;
    crownHinge.visible = is3H;
    ribMat.wireframe = cutaway;
    const x = THREE.MathUtils.lerp(-L / 2 + 0.5, L / 2 - 0.5, param / 100);
    loadArrow.position.set(x, rise + 1.56, 0);
    const ratio = 1 - Math.abs(x) / (L / 2);
    const hScale = 0.55 + 0.65 * ratio;
    thrustL.scale.setScalar(hScale);
    thrustR.scale.setScalar(hScale);
  };

  return {
    group,
    update,
    defaultCamera: { pos: [3.2, 3.0, 6.2], target: [0, 1.3, 0] },
    metrics: ({ param, variant }) => {
      const u = param / 100;
      const x = -0.5 + u;
      const H = (variant === 0 ? 180 : 165) * (1 - 2.6 * x * x * 0.45);
      return [
        { label: 'Arch Type', value: variant === 0 ? '3-Hinged (Det.)' : '2-Hinged (Indet.)' },
        { label: 'Load x/L', value: u.toFixed(2) },
        { label: 'Horiz. Thrust H', value: `${Math.max(40, H).toFixed(0)} kN` },
      ];
    },
    legend: [
      { color: '#4338CA', label: 'Parabolic Arch Rib' },
      { color: '#D97706', label: 'Hinge Pins & Load' },
      { color: '#DC2626', label: 'Horizontal Thrust H' },
    ],
  };
}
