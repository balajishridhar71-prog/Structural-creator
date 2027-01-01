import * as THREE from 'three';
import {
  type BuiltModelHandle,
  type ModelBuildParams,
  createForceArrow,
  stressToColor,
} from './modelMaterials';

/** CE25301 — Deflected Cantilever / Simply Supported Beam with FEA Bending Stress Contours */
export function buildBeamFEA(): BuiltModelHandle {
  const group = new THREE.Group();
  const L = 6.0;
  const H = 0.72;
  const W = 0.85;
  const segX = 48;
  const segY = 12;
  const segZ = 4;

  const beamGeo = new THREE.BoxGeometry(L, H, W, segX, segY, segZ);
  const posAttr = beamGeo.attributes.position as THREE.BufferAttribute;
  const basePos = new Float32Array(posAttr.array.length);
  basePos.set(posAttr.array as Float32Array);

  const colors = new Float32Array(posAttr.count * 3);
  beamGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const beamMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.42,
    metalness: 0.18,
  });
  const beamMesh = new THREE.Mesh(beamGeo, beamMat);
  beamMesh.castShadow = true;
  beamMesh.receiveShadow = true;
  beamMesh.position.y = 1.15;
  group.add(beamMesh);

  // Neutral axis ribbon reference line
  const naMat = new THREE.LineBasicMaterial({ color: 0x0f172a });
  const naGeo = new THREE.BufferGeometry().setFromPoints(
    Array.from({ length: segX + 1 }, (_, i) => new THREE.Vector3(-L / 2 + (i / segX) * L, 1.15, W / 2 + 0.015)),
  );
  const naLine = new THREE.Line(naGeo, naMat);
  group.add(naLine);

  // Supports group
  const supportMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.5,
    metalness: 0.65,
  });
  const wallAbutment = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.2, 1.65), supportMat);
  wallAbutment.position.set(-L / 2 - 0.275, 1.1, 0);
  wallAbutment.castShadow = true;
  wallAbutment.receiveShadow = true;

  const wallBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.2, 1.9), supportMat);
  wallBase.position.set(-L / 2 - 0.275, 0.1, 0);
  wallBase.receiveShadow = true;

  const pinGroup = new THREE.Group();
  const pinCone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.65, 4), supportMat);
  pinCone.rotation.y = Math.PI / 4;
  pinCone.position.set(-L / 2 + 0.1, 0.46, 0);
  pinCone.castShadow = true;
  const pinPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.15, 1.1), supportMat);
  pinPlinth.position.set(-L / 2 + 0.1, 0.075, 0);
  pinGroup.add(pinCone, pinPlinth);

  const rollerGroup = new THREE.Group();
  const rollerCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.82, 24), supportMat);
  rollerCyl.rotation.x = Math.PI / 2;
  rollerCyl.position.set(L / 2 - 0.1, 0.57, 0);
  rollerCyl.castShadow = true;
  const rollerBlock = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.35, 1.05), supportMat);
  rollerBlock.position.set(L / 2 - 0.1, 0.175, 0);
  rollerGroup.add(rollerCyl, rollerBlock);

  group.add(wallAbutment, wallBase, pinGroup, rollerGroup);

  // Load arrow
  const loadArrow = createForceArrow(1.05, 0xd97706, 0.14, 0.048);
  loadArrow.rotation.z = Math.PI; // pointing downward
  group.add(loadArrow);

  const colorTmp = new THREE.Color();

  const update = ({ param, variant, cutaway }: ModelBuildParams) => {
    const loadFrac = Math.max(0.05, param / 100);
    const isSimplySupported = variant === 1;
    wallAbutment.visible = !isSimplySupported;
    wallBase.visible = !isSimplySupported;
    pinGroup.visible = isSimplySupported;
    rollerGroup.visible = isSimplySupported;

    beamMat.wireframe = cutaway;
    const maxDefl = (isSimplySupported ? 0.85 : 1.08) * loadFrac;

    const colAttr = beamGeo.attributes.color as THREE.BufferAttribute;
    const naPos = naGeo.attributes.position as THREE.BufferAttribute;

    for (let i = 0; i < posAttr.count; i++) {
      const bx = basePos[i * 3];
      const by = basePos[i * 3 + 1];
      const bz = basePos[i * 3 + 2];
      const u = (bx + L / 2) / L; // 0..1

      let v = 0; // downward deflection (positive = down)
      let momentNorm = 0; // +1 sagging (compression top), -1 hogging (tension top)

      if (!isSimplySupported) {
        // Cantilever tip load: v(u) = maxDefl * (3u^2 - u^3)/2
        v = maxDefl * 0.5 * (3 * u * u - u * u * u);
        momentNorm = -(1 - u); // hogging: tension on top, compression on bottom
      } else {
        // Simply supported midspan point load: v(u) symmetric cubic
        const s = u <= 0.5 ? u : 1 - u;
        v = maxDefl * (3 * s - 4 * s * s * s);
        momentNorm = 2 * s; // sagging: compression on top, tension on bottom
      }

      posAttr.setXYZ(i, bx, by - v, bz);

      // Bending stress σ = -M*y/I. When momentNorm > 0 (sagging), y > 0 is compression (-1 red)
      const yNorm = by / (H / 2); // -1..+1
      const stressNorm = -momentNorm * yNorm * (0.25 + 0.75 * loadFrac);
      stressToColor(stressNorm, colorTmp);
      colAttr.setXYZ(i, colorTmp.r, colorTmp.g, colorTmp.b);
    }

    for (let k = 0; k <= segX; k++) {
      const u = k / segX;
      const x = -L / 2 + u * L;
      const s = u <= 0.5 ? u : 1 - u;
      const v = isSimplySupported
        ? maxDefl * (3 * s - 4 * s * s * s)
        : maxDefl * 0.5 * (3 * u * u - u * u * u);
      naPos.setXYZ(k, x, 1.15 - v, W / 2 + 0.015);
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    naPos.needsUpdate = true;
    beamGeo.computeVertexNormals();

    if (!isSimplySupported) {
      loadArrow.position.set(L / 2 - 0.05, 1.15 - maxDefl + H / 2 + 1.05 + 0.06, 0);
    } else {
      loadArrow.position.set(0, 1.15 - maxDefl + H / 2 + 1.05 + 0.06, 0);
    }
    loadArrow.scale.setScalar(0.75 + 0.35 * loadFrac);
  };

  return {
    group,
    update,
    defaultCamera: { pos: [4.2, 3.6, 6.2], target: [0, 0.9, 0] },
    metrics: ({ param, variant }) => {
      const P = Math.round(10 + param * 0.9);
      const isSS = variant === 1;
      const Mmax = isSS ? (P * 6) / 4 : P * 6;
      const deflMm = ((isSS ? 0.55 : 2.8) * P) / 10;
      return [
        { label: 'Load P', value: `${P} kN` },
        { label: 'Mmax', value: `${Mmax.toFixed(0)} kN·m` },
        { label: 'Max Defl δ', value: `${deflMm.toFixed(1)} mm` },
      ];
    },
    legend: [
      { color: '#DC2626', label: 'Compression (−)' },
      { color: '#10B981', label: 'Neutral Axis' },
      { color: '#0284C7', label: 'Tension (+)' },
    ],
  };
}

/** CE25301 — 3D Elemental Stress Cube with Mohr’s Circle Rotation */
export function buildMohr3D(): BuiltModelHandle {
  const group = new THREE.Group();
  const cubeSize = 1.9;

  const cubeGroup = new THREE.Group();
  cubeGroup.position.y = 1.65;
  group.add(cubeGroup);

  const cubeMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.35,
    metalness: 0.45,
    transparent: true,
    opacity: 0.92,
  });
  const cubeMesh = new THREE.Mesh(new THREE.BoxGeometry(cubeSize, cubeSize, cubeSize), cubeMat);
  cubeMesh.castShadow = true;
  cubeGroup.add(cubeMesh);

  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(cubeSize + 0.01, cubeSize + 0.01, cubeSize + 0.01)),
    new THREE.LineBasicMaterial({ color: 0x0f172a }),
  );
  cubeGroup.add(edges);

  // Diagonal principal stress plane indicator inside cube
  const planeMat = new THREE.MeshStandardMaterial({
    color: 0x0369a1,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.45,
    roughness: 0.4,
    metalness: 0.1,
  });
  const principalPlane = new THREE.Mesh(new THREE.PlaneGeometry(cubeSize * 0.96, cubeSize * 0.96), planeMat);
  cubeGroup.add(principalPlane);

  // Normal stress arrows along +X/-X (σx = 80 MPa tension) and +Y/-Y (σy = -30 MPa compression)
  const sxPos = createForceArrow(1.05, 0x0284c7);
  sxPos.rotation.z = -Math.PI / 2;
  sxPos.position.set(cubeSize / 2 + 0.04, 0, 0);
  const sxNeg = createForceArrow(1.05, 0x0284c7);
  sxNeg.rotation.z = Math.PI / 2;
  sxNeg.position.set(-cubeSize / 2 - 0.04, 0, 0);

  const syPos = createForceArrow(0.85, 0xdc2626);
  syPos.rotation.z = Math.PI;
  syPos.position.set(0, cubeSize / 2 + 0.9, 0);
  const syNeg = createForceArrow(0.85, 0xdc2626);
  syNeg.position.set(0, -cubeSize / 2 - 0.9, 0);

  // Shear stress arrows τxy (amber)
  const tauRight = createForceArrow(0.95, 0xd97706, 0.075, 0.025);
  tauRight.position.set(cubeSize / 2 + 0.1, -0.45, 0);
  const tauLeft = createForceArrow(0.95, 0xd97706, 0.075, 0.025);
  tauLeft.rotation.z = Math.PI;
  tauLeft.position.set(-cubeSize / 2 - 0.1, 0.45, 0);

  const tauTop = createForceArrow(0.95, 0xd97706, 0.075, 0.025);
  tauTop.rotation.z = -Math.PI / 2;
  tauTop.position.set(-0.45, cubeSize / 2 + 0.1, 0);
  const tauBottom = createForceArrow(0.95, 0xd97706, 0.075, 0.025);
  tauBottom.rotation.z = Math.PI / 2;
  tauBottom.position.set(0.45, -cubeSize / 2 - 0.1, 0);

  // Subtle base pedestal
  const ped = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.35, 0.14, 32),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.5 }),
  );
  ped.position.y = 0.07;
  ped.receiveShadow = true;
  group.add(ped);

  cubeGroup.add(sxPos, sxNeg, syPos, syNeg, tauRight, tauLeft, tauTop, tauBottom);

  const update = ({ param, variant, cutaway }: ModelBuildParams) => {
    const thetaDeg = (param / 100) * 180;
    const rad = THREE.MathUtils.degToRad(thetaDeg);
    const sx = 80;
    const sy = variant === 1 ? 20 : -30;
    const txy = variant === 1 ? 55 : 40;

    const avg = (sx + sy) / 2;
    const R = Math.hypot((sx - sy) / 2, txy);
    const sn = avg + ((sx - sy) / 2) * Math.cos(2 * rad) + txy * Math.sin(2 * rad);
    const tt = -((sx - sy) / 2) * Math.sin(2 * rad) + txy * Math.cos(2 * rad);

    cubeMat.opacity = cutaway ? 0.32 : 0.92;
    cubeMat.depthWrite = !cutaway;
    cubeGroup.rotation.z = rad;
    principalPlane.rotation.y = Math.PI / 2;
    principalPlane.rotation.z = -rad + 0.5 * Math.atan2(2 * txy, sx - sy);

    const sxScale = Math.max(0.35, Math.abs(sn) / 80);
    sxPos.scale.setScalar(sxScale);
    sxNeg.scale.setScalar(sxScale);
    const tScale = Math.max(0.25, Math.abs(tt) / Math.max(R, 1));
    tauRight.scale.setScalar(tScale);
    tauLeft.scale.setScalar(tScale);
    tauTop.scale.setScalar(tScale);
    tauBottom.scale.setScalar(tScale);
  };

  return {
    group,
    update,
    defaultCamera: { pos: [3.6, 3.2, 5.2], target: [0, 1.5, 0] },
    metrics: ({ param, variant }) => {
      const deg = (param / 100) * 180;
      const rad = THREE.MathUtils.degToRad(deg);
      const sx = 80;
      const sy = variant === 1 ? 20 : -30;
      const txy = variant === 1 ? 55 : 40;
      const avg = (sx + sy) / 2;
      const R = Math.hypot((sx - sy) / 2, txy);
      const sn = avg + ((sx - sy) / 2) * Math.cos(2 * rad) + txy * Math.sin(2 * rad);
      const tt = -((sx - sy) / 2) * Math.sin(2 * rad) + txy * Math.cos(2 * rad);
      return [
        { label: 'Plane θ', value: `${deg.toFixed(0)}°` },
        { label: 'σx′ / τmax', value: `${sn.toFixed(0)} / ${R.toFixed(0)} MPa` },
        { label: 'τx′y′', value: `${tt.toFixed(0)} MPa` },
      ];
    },
    legend: [
      { color: '#0284C7', label: 'Normal Tension σx' },
      { color: '#DC2626', label: 'Normal Comp. σy' },
      { color: '#D97706', label: 'Shear τxy' },
    ],
  };
}

/** CE25401 — 3D Column Buckling with Euler Mode Shapes 1, 2, 3 */
export function buildEulerColumn(): BuiltModelHandle {
  const group = new THREE.Group();
  const H = 4.6;
  const segY = 64;

  const colGeo = new THREE.CylinderGeometry(0.16, 0.16, H, 18, segY);
  const posAttr = colGeo.attributes.position as THREE.BufferAttribute;
  const basePos = new Float32Array(posAttr.array.length);
  basePos.set(posAttr.array as Float32Array);

  const colors = new Float32Array(posAttr.count * 3);
  colGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const colMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.3,
    metalness: 0.72,
  });
  const colMesh = new THREE.Mesh(colGeo, colMat);
  colMesh.position.y = H / 2 + 0.18;
  colMesh.castShadow = true;
  group.add(colMesh);

  // Reference undeformed vertical centerline
  const refLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0.18, 0),
      new THREE.Vector3(0, H + 0.18, 0),
    ]),
    new THREE.LineDashedMaterial({ color: 0x64748b, dashSize: 0.14, gapSize: 0.1 }),
  );
  refLine.computeLineDistances();
  group.add(refLine);

  // Base & top loading plates
  const plateMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.75 });
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 1.4), plateMat);
  basePlate.position.y = 0.09;
  basePlate.receiveShadow = true;
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 1.1), plateMat);
  topCap.castShadow = true;
  group.add(basePlate, topCap);

  // Four anchor bolts on base plate
  const boltGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.1, 6);
  const boltMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.9 });
  [
    [-0.5, -0.5],
    [0.5, -0.5],
    [-0.5, 0.5],
    [0.5, 0.5],
  ].forEach(([bx, bz]) => {
    const b = new THREE.Mesh(boltGeo, boltMat);
    b.position.set(bx, 0.2, bz);
    group.add(b);
  });

  const loadArrow = createForceArrow(1.0, 0xdc2626, 0.14, 0.05);
  loadArrow.rotation.z = Math.PI;
  group.add(loadArrow);

  const colorTmp = new THREE.Color();

  const update = ({ param, variant, cutaway }: ModelBuildParams) => {
    const mode = variant === 1 ? 2 : 1; // 1 = single bow (Pcr), 2 = S-curve (4 Pcr)
    const loadRatio = param / 100; // 0..1 -> amp grows sharply near critical buckling
    const amp = (0.04 + Math.pow(loadRatio, 1.4) * (mode === 1 ? 0.92 : 0.62));
    colMat.wireframe = cutaway;

    const colAttr = colGeo.attributes.color as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      const bx = basePos[i * 3];
      const by = basePos[i * 3 + 1];
      const bz = basePos[i * 3 + 2];
      const u = (by + H / 2) / H; // 0..1
      const shape = Math.sin(mode * Math.PI * u);
      const disp = amp * shape;
      const drop = 0.28 * amp * amp * Math.pow(u, 1.2);
      posAttr.setXYZ(i, bx + disp, by - drop, bz);

      // Curvature stress proxy (compression + bending on inner bow)
      const stress = -0.35 - 0.65 * Math.abs(shape) * loadRatio;
      stressToColor(stress, colorTmp);
      colAttr.setXYZ(i, colorTmp.r, colorTmp.g, colorTmp.b);
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    colGeo.computeVertexNormals();

    const topY = H + 0.26 - 0.28 * amp * amp;
    topCap.position.y = topY;
    loadArrow.position.set(0, topY + 1.15, 0);
  };

  return {
    group,
    update,
    defaultCamera: { pos: [4.2, 3.3, 5.8], target: [0, 2.3, 0] },
    metrics: ({ param, variant }) => {
      const mode = variant === 1 ? 2 : 1;
      const pcr = mode === 1 ? 412 : 1648;
      const pApplied = (pcr * Math.max(0.1, param / 100)).toFixed(0);
      return [
        { label: 'Buckling Mode', value: `n = ${mode} (${mode * mode}·Pcr)` },
        { label: 'Load P', value: `${pApplied} kN` },
        { label: 'Euler Pcr', value: `${pcr} kN` },
      ];
    },
    legend: [
      { color: '#DC2626', label: 'Peak Bending Comp.' },
      { color: '#10B981', label: 'Inflection Point' },
    ],
  };
}

/** CE25401 — 3D Thick Cylinder Pressure Vessel (Lamé Hoop & Radial Stress) */
export function buildThickCylinder(): BuiltModelHandle {
  const group = new THREE.Group();
  const rIn = 0.72;
  const rOut = 1.48;
  const length = 2.6;

  // Build 270-degree cutaway thick cylinder via ExtrudeGeometry
  const outerShape = new THREE.Shape();
  const startAng = 0;
  const endAng = Math.PI * 1.5;
  outerShape.absarc(0, 0, rOut, startAng, endAng, false);
  outerShape.lineTo(Math.cos(endAng) * rIn, Math.sin(endAng) * rIn);
  outerShape.absarc(0, 0, rIn, endAng, startAng, true);
  outerShape.closePath();

  const cylGeo = new THREE.ExtrudeGeometry(outerShape, {
    depth: length,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
    curveSegments: 48,
  });
  cylGeo.center();

  // Apply vertex colors reflecting Lamé hoop stress σθ(r) = p·ri²/(ro²-ri²) * (1 + ro²/r²)
  const posAttr = cylGeo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(posAttr.count * 3);
  const tmp = new THREE.Color();
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const r = THREE.MathUtils.clamp(Math.hypot(x, y), rIn, rOut);
    const normR = (r - rIn) / (rOut - rIn); // 0 at inner wall (max hoop tension), 1 at outer
    // Map inner max hoop stress to red-amber and outer to cool blue
    tmp.setRGB(
      THREE.MathUtils.lerp(0.86, 0.09, normR),
      THREE.MathUtils.lerp(0.18, 0.45, normR),
      THREE.MathUtils.lerp(0.14, 0.78, normR),
    );
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  cylGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const cylMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.32,
    metalness: 0.62,
  });
  const cylMesh = new THREE.Mesh(cylGeo, cylMat);
  cylMesh.rotation.x = Math.PI / 2;
  cylMesh.position.y = 1.65;
  cylMesh.castShadow = true;
  group.add(cylMesh);

  // Radial pressure arrows inside cavity
  const arrowsGroup = new THREE.Group();
  arrowsGroup.position.y = 1.65;
  const arrowList: THREE.Group[] = [];
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 1.45 + 0.1;
    const arr = createForceArrow(0.55, 0xd97706, 0.08, 0.025);
    arr.position.set(Math.cos(ang) * 0.15, 0, Math.sin(ang) * 0.15);
    arr.rotation.z = -Math.PI / 2;
    arr.rotation.y = -ang;
    arrowsGroup.add(arr);
    arrowList.push(arr);
  }
  group.add(arrowsGroup);

  // Hoop stress arrows tangent to cutaway wall
  const hoop1 = createForceArrow(0.85, 0x0284c7, 0.09, 0.03);
  hoop1.position.set(rIn + 0.25, 2.2, 0.05);
  hoop1.rotation.x = Math.PI / 2;
  const hoop2 = createForceArrow(0.85, 0x0284c7, 0.09, 0.03);
  hoop2.position.set(0.05, 2.2, rIn + 0.25);
  hoop2.rotation.z = Math.PI / 2;
  group.add(hoop1, hoop2);

  // Steel cradle pedestal
  const cradle = new THREE.Mesh(
    new THREE.CylinderGeometry(1.55, 1.75, 0.22, 32),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.5 }),
  );
  cradle.position.y = 0.11;
  cradle.receiveShadow = true;
  group.add(cradle);

  const update = ({ param, cutaway }: ModelBuildParams) => {
    const scale = 0.65 + (param / 100) * 0.65;
    cylMat.wireframe = cutaway;
    arrowList.forEach((a) => a.scale.setScalar(scale));
    hoop1.scale.setScalar(scale);
    hoop2.scale.setScalar(scale);
  };

  return {
    group,
    update,
    defaultCamera: { pos: [4.2, 3.6, 4.4], target: [0, 1.5, 0] },
    metrics: ({ param, variant }) => {
      const p = Math.round(5 + param * 0.45);
      const k = variant === 1 ? 2.4 : 2.05;
      const sigmaHMax = p * ((k * k + 1) / (k * k - 1));
      return [
        { label: 'Internal p', value: `${p} MPa` },
        { label: 'Peak Hoop σθ', value: `${sigmaHMax.toFixed(1)} MPa` },
        { label: 'Radial σr (in)', value: `−${p} MPa` },
      ];
    },
    legend: [
      { color: '#DC2626', label: 'Inner Wall Max σθ' },
      { color: '#0284C7', label: 'Outer Wall Min σθ' },
      { color: '#D97706', label: 'Internal Pressure p' },
    ],
  };
}
