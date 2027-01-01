import * as THREE from 'three';
import {
  type BuiltModelHandle,
  type ModelBuildParams,
  createBrushedConcreteTexture,
  createForceArrow,
  createIBeamGeometry,
  positionCylinderBetween,
} from './modelMaterials';

/** CE25404 — 3D Cutaway RC Beam (Rebar Cage, Stirrups, Neutral Axis & Compression Zone) */
export function buildRCBeam(): BuiltModelHandle {
  const group = new THREE.Group();
  const L = 5.4;
  const B = 1.25;
  const D = 1.95;
  const cover = 0.14;
  const centerY = 1.35;

  const concreteTex = createBrushedConcreteTexture();
  const concreteMat = new THREE.MeshStandardMaterial({
    map: concreteTex,
    color: 0xcbd5e1,
    roughness: 0.85,
    metalness: 0.05,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const concreteBox = new THREE.Mesh(new THREE.BoxGeometry(L, D, B), concreteMat);
  concreteBox.position.y = centerY;
  group.add(concreteBox);

  // Subtle concrete edge frame
  group.add(
    new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(L, D, B)),
      new THREE.LineBasicMaterial({ color: 0x64748b }),
    ),
  );
  const edgeObj = group.children[group.children.length - 1];
  edgeObj.position.y = centerY;

  // Concrete compression zone block above neutral axis
  const compMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.45,
    metalness: 0.1,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  });
  const compBlock = new THREE.Mesh(new THREE.BoxGeometry(L * 0.99, 0.72, B * 0.98), compMat);
  group.add(compBlock);

  // Neutral axis plane indicator
  const naPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(L + 0.12, B + 0.12),
    new THREE.MeshBasicMaterial({ color: 0x059669, side: THREE.DoubleSide, transparent: true, opacity: 0.55 }),
  );
  naPlane.rotation.x = Math.PI / 2;
  group.add(naPlane);

  // Longitudinal tension rebars (blue-steel deformed bars)
  const tensionMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.25, metalness: 0.85 });
  const compBarMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.28, metalness: 0.82 });
  const barGeo = new THREE.CylinderGeometry(0.055, 0.055, L - 0.18, 12);
  barGeo.rotateZ(Math.PI / 2);

  [-0.36, -0.12, 0.12, 0.36].forEach((z) => {
    const bar = new THREE.Mesh(barGeo, tensionMat);
    bar.position.set(0, centerY - D / 2 + cover + 0.06, z);
    bar.castShadow = true;
    group.add(bar);
  });

  // Top hanger / compression bars
  const hangerGeo = new THREE.CylinderGeometry(0.04, 0.04, L - 0.18, 12);
  hangerGeo.rotateZ(Math.PI / 2);
  [-0.34, 0.34].forEach((z) => {
    const bar = new THREE.Mesh(hangerGeo, compBarMat);
    bar.position.set(0, centerY + D / 2 - cover - 0.04, z);
    bar.castShadow = true;
    group.add(bar);
  });

  // Closed rectangular shear stirrups (tighter spacing near supports!)
  const stirrupMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.32, metalness: 0.78 });
  const sW = B - 2 * cover;
  const sH = D - 2 * cover;
  const hw = sW / 2;
  const hh = sH / 2;
  const stirrupPath = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, -hh, -hw),
      new THREE.Vector3(0, hh, -hw),
      new THREE.Vector3(0, hh, hw),
      new THREE.Vector3(0, -hh, hw),
    ],
    true,
    'catmullrom',
    0.05,
  );
  const stirrupGeo = new THREE.TubeGeometry(stirrupPath, 32, 0.024, 8, true);

  const stirrupXs = [-2.4, -2.05, -1.7, -1.25, -0.75, -0.25, 0.25, 0.75, 1.25, 1.7, 2.05, 2.4];
  stirrupXs.forEach((x) => {
    const st = new THREE.Mesh(stirrupGeo, stirrupMat);
    st.position.set(x, centerY, 0);
    st.castShadow = true;
    group.add(st);
  });

  // Concrete support pedestals
  const pedMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7, metalness: 0.1 });
  [-L / 2 + 0.35, L / 2 - 0.35].forEach((x) => {
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.55, centerY - D / 2, B + 0.2), pedMat);
    ped.position.set(x, (centerY - D / 2) / 2, 0);
    ped.receiveShadow = true;
    group.add(ped);
  });

  const update = ({ param, variant, cutaway }: ModelBuildParams) => {
    // param controls xu/d ratio from 0.22 (under-reinforced) to 0.56 (over-reinforced)
    const xuRatio = THREE.MathUtils.lerp(0.22, variant === 1 ? 0.58 : 0.48, param / 100);
    const dEff = D - cover - 0.06;
    const xu = xuRatio * dEff;
    const topY = centerY + D / 2;
    compBlock.scale.y = Math.max(0.15, xu / 0.72);
    compBlock.position.set(0, topY - xu / 2, 0);
    naPlane.position.set(0, topY - xu, 0);
    concreteMat.opacity = cutaway ? 0.14 : 0.38;
  };

  return {
    group,
    update,
    defaultCamera: { pos: [4.2, 3.2, 5.0], target: [0, 1.3, 0] },
    metrics: ({ param, variant }) => {
      const xuRatio = THREE.MathUtils.lerp(0.22, variant === 1 ? 0.58 : 0.48, param / 100);
      const isOver = xuRatio > 0.48;
      return [
        { label: 'xu / d (Fe 415)', value: xuRatio.toFixed(2) },
        { label: 'Section Mode', value: isOver ? 'Over-Reinforced' : 'Under-Reinforced' },
        { label: 'IS 456 Limit', value: 'xu,max/d = 0.48' },
      ];
    },
    legend: [
      { color: '#DC2626', label: 'Compression Block (0.36 fck)' },
      { color: '#059669', label: 'Neutral Axis xu' },
      { color: '#0284C7', label: 'Tension Rebar (Ast)' },
      { color: '#D97706', label: 'Shear Stirrups' },
    ],
  };
}

/** CE25404 — 3D Isolated Pad Footing Reinforcement & Bearing Pressure */
export function buildIsolatedFooting(): BuiltModelHandle {
  const group = new THREE.Group();
  const footW = 3.6;
  const footH = 0.62;
  const colW = 0.75;
  const colH = 2.0;

  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.85,
    metalness: 0.05,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
  });
  const padMesh = new THREE.Mesh(new THREE.BoxGeometry(footW, footH, footW), concreteMat);
  padMesh.position.y = 0.65 + footH / 2;
  group.add(padMesh);

  const colMesh = new THREE.Mesh(new THREE.BoxGeometry(colW, colH, colW), concreteMat);
  colMesh.position.y = 0.65 + footH + colH / 2;
  group.add(colMesh);

  const padEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(footW, footH, footW)),
    new THREE.LineBasicMaterial({ color: 0x475569 }),
  );
  padEdges.position.y = 0.65 + footH / 2;
  group.add(padEdges);

  // Orthogonal bottom rebar mat
  const barMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.25, metalness: 0.85 });
  const barGeo = new THREE.CylinderGeometry(0.036, 0.036, footW - 0.24, 10);
  const numBars = 8;
  for (let i = 0; i < numBars; i++) {
    const off = THREE.MathUtils.lerp(-footW / 2 + 0.25, footW / 2 - 0.25, i / (numBars - 1));
    const bx = new THREE.Mesh(barGeo, barMat);
    bx.rotation.z = Math.PI / 2;
    bx.position.set(0, 0.78, off);
    const bz = new THREE.Mesh(barGeo, barMat);
    bz.rotation.x = Math.PI / 2;
    bz.position.set(off, 0.85, 0);
    group.add(bx, bz);
  }

  // Column starter dowel bars with L-bends onto footing mat
  const dowelMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.28, metalness: 0.82 });
  const corners: [number, number][] = [
    [-0.24, -0.24],
    [0.24, -0.24],
    [-0.24, 0.24],
    [0.24, 0.24],
  ];
  corners.forEach(([cx, cz]) => {
    const sx = Math.sign(cx);
    const sz = Math.sign(cz);
    const path = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cx + sx * 0.52, 0.9, cz + sz * 0.15),
      new THREE.Vector3(cx, 0.92, cz),
      new THREE.Vector3(cx, 0.65 + footH + colH - 0.12, cz),
    ]);
    const dowel = new THREE.Mesh(new THREE.TubeGeometry(path, 20, 0.04, 8, false), dowelMat);
    group.add(dowel);
  });

  // Upward soil bearing pressure arrows beneath footing
  const soilArrows: THREE.Group[] = [];
  for (let ix = -1; ix <= 1; ix++) {
    for (let iz = -1; iz <= 1; iz++) {
      const arr = createForceArrow(0.58, 0x059669, 0.075, 0.024);
      arr.position.set(ix * 1.1, 0.02, iz * 1.1);
      group.add(arr);
      soilArrows.push(arr);
    }
  }

  // Downward column load arrow
  const loadArrow = createForceArrow(0.95, 0xd97706, 0.13, 0.048);
  loadArrow.rotation.z = Math.PI;
  loadArrow.position.set(0, 0.65 + footH + colH + 1.05, 0);
  group.add(loadArrow);

  const update = ({ param, variant, cutaway }: ModelBuildParams) => {
    const s = 0.6 + (param / 100) * 0.6;
    concreteMat.opacity = cutaway ? 0.14 : 0.36;
    loadArrow.scale.setScalar(s);
    soilArrows.forEach((arr, idx) => {
      // Variant 1 demonstrates eccentric linear bearing distribution
      const xBias = variant === 1 ? 1 + (Math.floor(idx / 3) - 1) * 0.35 : 1;
      arr.scale.set(1, s * xBias, 1);
    });
  };

  return {
    group,
    update,
    defaultCamera: { pos: [4.2, 3.6, 5.2], target: [0, 1.3, 0] },
    metrics: ({ param, variant }) => {
      const Pu = Math.round(600 + param * 14);
      const qMax = ((Pu / (2.4 * 2.4)) * (variant === 1 ? 1.32 : 1.0)).toFixed(0);
      return [
        { label: 'Axial Load Pu', value: `${Pu} kN` },
        { label: 'Peak Bearing q', value: `${qMax} kN/m²` },
        { label: 'Pressure', value: variant === 1 ? 'Eccentric' : 'Uniform' },
      ];
    },
    legend: [
      { color: '#0284C7', label: 'Bottom Rebar Mat' },
      { color: '#B91C1C', label: 'Starter Dowels' },
      { color: '#059669', label: 'Soil Reaction q' },
    ],
  };
}

/** CE3601 — 3D Steel Bolted Gusset Plate Connection (HSFG Bolts, I-Beam to Column) */
export function buildBoltedGusset(): BuiltModelHandle {
  const group = new THREE.Group();
  const colMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.32, metalness: 0.82 });
  const beamMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.28, metalness: 0.78 });
  const gussetMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.38, metalness: 0.65 });
  const boltMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.94 });

  // Vertical wide-flange I-Column
  const colGeo = createIBeamGeometry(4.2, 0.78, 0.72, 0.08, 0.06);
  const colMesh = new THREE.Mesh(colGeo, colMat);
  colMesh.rotation.x = Math.PI / 2;
  colMesh.position.set(-1.1, 2.1, 0);
  colMesh.castShadow = true;
  group.add(colMesh);

  // Horizontal I-Beam joining into column
  const beamGeo = createIBeamGeometry(3.0, 0.68, 0.56, 0.075, 0.055);
  const beamMesh = new THREE.Mesh(beamGeo, beamMat);
  beamMesh.rotation.y = Math.PI / 2;
  beamMesh.position.set(0.85, 2.1, 0);
  beamMesh.castShadow = true;
  group.add(beamMesh);

  // Gusset plate with chamfered profile
  const gShape = new THREE.Shape();
  gShape.moveTo(-0.72, -0.58);
  gShape.lineTo(0.82, -0.58);
  gShape.lineTo(0.82, 0.58);
  gShape.lineTo(-0.72, 0.58);
  gShape.closePath();
  const gussetGeo = new THREE.ExtrudeGeometry(gShape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  gussetGeo.center();
  const gussetFront = new THREE.Mesh(gussetGeo, gussetMat);
  gussetFront.position.set(-0.22, 2.1, 0.085);
  const gussetBack = new THREE.Mesh(gussetGeo, gussetMat);
  gussetBack.position.set(-0.22, 2.1, -0.085);
  group.add(gussetFront, gussetBack);

  // Instanced HSFG Hex Bolts (12 bolts)
  const boltGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.28, 6);
  boltGeo.rotateX(Math.PI / 2);
  const boltCoords: [number, number][] = [];
  [-0.58, -0.34, 0.08, 0.36, 0.62].forEach((bx) => {
    [-0.22, 0.22].forEach((by) => {
      boltCoords.push([bx - 0.22, 2.1 + by]);
    });
  });
  const boltsMesh = new THREE.InstancedMesh(boltGeo, boltMat, boltCoords.length);
  const dummy = new THREE.Object3D();
  boltCoords.forEach(([x, y], i) => {
    dummy.position.set(x, y, 0);
    dummy.updateMatrix();
    boltsMesh.setMatrixAt(i, dummy.matrix);
  });
  boltsMesh.instanceMatrix.needsUpdate = true;
  boltsMesh.computeBoundingSphere();
  group.add(boltsMesh);

  // Base plate
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.16, 1.3), colMat);
  basePlate.position.set(-1.1, 0.08, 0);
  basePlate.receiveShadow = true;
  group.add(basePlate);

  const update = ({ param, cutaway }: ModelBuildParams) => {
    const explode = (param / 100) * 0.55;
    gussetFront.position.z = 0.085 + explode;
    gussetBack.position.z = -0.085 - explode;
    beamMesh.position.x = 0.85 + explode * 1.1;
    colMat.wireframe = cutaway;
    beamMat.wireframe = cutaway;
  };

  return {
    group,
    update,
    defaultCamera: { pos: [3.2, 3.1, 4.6], target: [-0.1, 2.0, 0] },
    metrics: ({ param, variant }) => {
      const boltGrade = variant === 1 ? 'HSFG 10.9' : 'Bolt 4.6';
      const Vd = variant === 1 ? 640 : 380;
      return [
        { label: 'Explode View', value: `${param}%` },
        { label: 'Fastener', value: boltGrade },
        { label: 'Shear Cap. Vd', value: `${Vd} kN` },
      ];
    },
    legend: [
      { color: '#334155', label: 'Column (ISHB)' },
      { color: '#0369A1', label: 'Beam (ISMB)' },
      { color: '#D97706', label: 'Gusset Plate' },
    ],
  };
}

/** CE3601 — 3D Industrial Steel Roof Truss with Longitudinal Purlins */
export function buildRoofTruss(): BuiltModelHandle {
  const group = new THREE.Group();
  const span = 6.0;
  const eaveH = 2.15;
  const ridgeH = 1.45;
  const bayZs = [-2.0, 0, 2.0];
  const half = span / 2;

  const colMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.78 });
  const chordMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.3, metalness: 0.75 });
  const webMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.38, metalness: 0.65 });
  const purlinMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.32, metalness: 0.72 });
  const cylGeo = new THREE.CylinderGeometry(0.042, 0.042, 1, 10);

  const addBar = (p1: THREE.Vector3, p2: THREE.Vector3, mat: THREE.Material, radiusScale = 1) => {
    const m = new THREE.Mesh(cylGeo, mat);
    positionCylinderBetween(m, p1, p2);
    m.scale.x *= radiusScale;
    m.scale.z *= radiusScale;
    m.castShadow = true;
    group.add(m);
  };

  bayZs.forEach((z) => {
    // Columns
    [-half, half].forEach((x) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.18, eaveH, 0.18), colMat);
      col.position.set(x, eaveH / 2, z);
      col.castShadow = true;
      group.add(col);
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.45), colMat);
      pad.position.set(x, 0.06, z);
      group.add(pad);
    });

    // Pratt Roof Truss joints
    const pL = new THREE.Vector3(-half, eaveH, z);
    const pR = new THREE.Vector3(half, eaveH, z);
    const pApex = new THREE.Vector3(0, eaveH + ridgeH, z);
    const pM = new THREE.Vector3(0, eaveH, z);
    const pL1 = new THREE.Vector3(-half * 0.5, eaveH, z);
    const pR1 = new THREE.Vector3(half * 0.5, eaveH, z);
    const pTopL1 = new THREE.Vector3(-half * 0.5, eaveH + ridgeH * 0.5, z);
    const pTopR1 = new THREE.Vector3(half * 0.5, eaveH + ridgeH * 0.5, z);

    addBar(pL, pApex, chordMat, 1.35);
    addBar(pR, pApex, chordMat, 1.35);
    addBar(pL, pR, chordMat, 1.15);
    addBar(pM, pApex, webMat);
    addBar(pL1, pTopL1, webMat);
    addBar(pR1, pTopR1, webMat);
    addBar(pL1, pApex, webMat);
    addBar(pR1, pApex, webMat);
  });

  // Longitudinal purlins across bays
  const purlinGeo = new THREE.BoxGeometry(0.12, 0.1, 4.4);
  const purlinCoords: [number, number][] = [
    [-half * 0.85, eaveH + ridgeH * 0.15 + 0.08],
    [-half * 0.42, eaveH + ridgeH * 0.58 + 0.08],
    [0, eaveH + ridgeH + 0.09],
    [half * 0.42, eaveH + ridgeH * 0.58 + 0.08],
    [half * 0.85, eaveH + ridgeH * 0.15 + 0.08],
  ];
  purlinCoords.forEach(([x, y]) => {
    const p = new THREE.Mesh(purlinGeo, purlinMat);
    p.position.set(x, y, 0);
    p.rotation.z = x === 0 ? 0 : x < 0 ? Math.atan2(ridgeH, half) : -Math.atan2(ridgeH, half);
    p.castShadow = true;
    group.add(p);
  });

  const windGroup = new THREE.Group();
  const wArr = createForceArrow(1.0, 0xdc2626, 0.11, 0.04);
  wArr.rotation.z = -Math.PI / 2;
  wArr.position.set(-half - 1.15, eaveH + ridgeH * 0.5, 0);
  windGroup.add(wArr);
  group.add(windGroup);

  const update = ({ param, variant, cutaway }: ModelBuildParams) => {
    const windScale = 0.6 + (param / 100) * 0.8;
    windGroup.scale.setScalar(windScale);
    windGroup.visible = variant === 0;
    chordMat.wireframe = cutaway;
    webMat.wireframe = cutaway;
  };

  return {
    group,
    update,
    defaultCamera: { pos: [5.4, 4.2, 6.2], target: [0, 1.8, 0] },
    metrics: ({ param, variant }) => {
      const wind = (0.8 + param * 0.015).toFixed(2);
      return [
        { label: 'Load Case', value: variant === 0 ? 'Wind Suction' : 'Gravity DL+LL' },
        { label: 'Pressure', value: `${wind} kN/m²` },
        { label: 'Pitch', value: '25.8° (Pratt)' },
      ];
    },
    legend: [
      { color: '#0369A1', label: 'Principal Rafters & Tie' },
      { color: '#059669', label: 'Web Struts / Ties' },
      { color: '#D97706', label: 'Roof Purlins' },
    ],
  };
}

/** CE3601 — 3D Plastic Hinge Collapse Mechanism on Continuous Steel Beam */
export function buildPlasticHinge(): BuiltModelHandle {
  const group = new THREE.Group();
  const L = 6.2;
  const half = L / 2;
  const baseY = 1.55;

  const leftMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.3, metalness: 0.78 });
  const rightMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.3, metalness: 0.78 });
  const segGeo = createIBeamGeometry(half / 2, 0.48, 0.36, 0.055, 0.04);
  segGeo.rotateY(Math.PI / 2);

  // Two segments per span forming hinges at mid-span and central support
  const sL1 = new THREE.Mesh(segGeo, leftMat);
  const sL2 = new THREE.Mesh(segGeo, leftMat);
  const sR1 = new THREE.Mesh(segGeo, rightMat);
  const sR2 = new THREE.Mesh(segGeo, rightMat);
  [sL1, sL2, sR1, sR2].forEach((m) => {
    m.castShadow = true;
    group.add(m);
  });

  // Glowing amber plastic hinge spheres
  const hingeMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    emissive: 0xb45309,
    emissiveIntensity: 0.35,
    roughness: 0.3,
    metalness: 0.3,
  });
  const hingeGeo = new THREE.SphereGeometry(0.18, 24, 18);
  const hCenter = new THREE.Mesh(hingeGeo, hingeMat);
  const hLeftMid = new THREE.Mesh(hingeGeo, hingeMat);
  const hRightMid = new THREE.Mesh(hingeGeo, hingeMat);
  group.add(hCenter, hLeftMid, hRightMid);

  // Fixed/Pinned supports at -half, 0, +half
  const supMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.4 });
  [-half, 0, half].forEach((x) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.42, baseY - 0.24, 0.72), supMat);
    p.position.set(x, (baseY - 0.24) / 2, 0);
    p.receiveShadow = true;
    group.add(p);
  });

  const loadArrow = createForceArrow(0.9, 0xdc2626, 0.12, 0.042);
  loadArrow.rotation.z = Math.PI;
  group.add(loadArrow);

  const update = ({ param, variant, cutaway }: ModelBuildParams) => {
    const lam = param / 100; // 0 = elastic, 0.65 = first hinge, 1.0 = collapse mechanism
    const drop = Math.max(0, (lam - 0.25) / 0.75) * 0.92;
    const angle = Math.atan2(drop, half / 2);

    // Left span collapses downward
    sL1.position.set(-half * 0.75, baseY - drop * 0.5, 0);
    sL1.rotation.z = -angle;
    sL2.position.set(-half * 0.25, baseY - drop * 0.5, 0);
    sL2.rotation.z = angle;

    // Right span either intact (variant 0) or symmetric collapse (variant 1)
    const rDrop = variant === 1 ? drop : drop * 0.06;
    const rAngle = Math.atan2(rDrop, half / 2);
    sR1.position.set(half * 0.25, baseY - rDrop * 0.5, 0);
    sR1.rotation.z = -rAngle;
    sR2.position.set(half * 0.75, baseY - rDrop * 0.5, 0);
    sR2.rotation.z = rAngle;

    hCenter.position.set(0, baseY + 0.02, 0);
    hLeftMid.position.set(-half / 2, baseY - drop, 0);
    hRightMid.position.set(half / 2, baseY - rDrop, 0);

    const showFirstHinge = lam > 0.35;
    const showMechanism = lam > 0.68;
    hCenter.visible = showFirstHinge;
    hLeftMid.visible = showMechanism;
    hRightMid.visible = showMechanism && variant === 1;
    hingeMat.emissiveIntensity = showMechanism ? 0.95 : 0.3;

    leftMat.wireframe = cutaway;
    rightMat.wireframe = cutaway;
    loadArrow.position.set(-half / 2, baseY - drop + 1.24, 0);
  };

  return {
    group,
    update,
    defaultCamera: { pos: [3.6, 3.0, 5.8], target: [0, 1.3, 0] },
    metrics: ({ param }) => {
      const lam = (param / 100) * 1.4;
      const state = lam < 0.55 ? 'Elastic' : lam < 0.95 ? '1st Hinge (B)' : 'Collapse (λu)';
      return [
        { label: 'Load Factor λ', value: lam.toFixed(2) },
        { label: 'Stage', value: state },
        { label: 'Collapse Wu', value: '6·Mp / L' },
      ];
    },
    legend: [
      { color: '#0369A1', label: 'Steel I-Beam Span' },
      { color: '#D97706', label: 'Plastic Hinge (Mp)' },
      { color: '#DC2626', label: 'Factored Load W' },
    ],
  };
}
