export type CourseCode =
  | 'CE25301'
  | 'CE25401'
  | 'CE3502'
  | 'CE3602'
  | 'CE25404'
  | 'CE3601';

export type LearningPathId = 'all' | 'pathA' | 'pathB' | 'pathC' | 'pathD';

export type Model3DId =
  | 'beam_fea'
  | 'mohr_3d'
  | 'euler_column'
  | 'thick_cylinder'
  | 'space_truss'
  | 'portal_frame'
  | 'suspension_bridge'
  | 'arch_3h_2h'
  | 'rc_beam'
  | 'isolated_footing'
  | 'bolted_gusset'
  | 'roof_truss'
  | 'plastic_hinge';

export type Graph2DId =
  | 'sfd_bmd'
  | 'mohr_2d'
  | 'buckling_curves'
  | 'stiffness_heatmap'
  | 'influence_lines'
  | 'rc_vs_steel';

export interface CourseTopic {
  id: string;
  title: string;
  detail: string;
  model3D?: Model3DId;
  graph2D?: Graph2DId;
  pathIds: Exclude<LearningPathId, 'all'>[];
}

export interface CourseSpec {
  code: CourseCode;
  title: string;
  shortTitle: string;
  semester: string;
  stageColumn: 0 | 1 | 2 | 3;
  stageLabel: string;
  ltpc: string;
  codeStandard?: string;
  accentColor: string;
  summary: string;
  equations: { label: string; expr: string }[];
  outcomes: string[];
  topics: CourseTopic[];
  models: { id: Model3DId; label: string; subtitle: string }[];
  graphs: { id: Graph2DId; label: string }[];
  position: { x: number; y: number; z: number };
}

export interface CurriculumLink {
  id: string;
  from: CourseCode;
  to: CourseCode;
  pathIds: Exclude<LearningPathId, 'all'>[];
  label: string;
  mechanism: string;
}

export interface LearningPathSpec {
  id: Exclude<LearningPathId, 'all'>;
  shortLabel: string;
  title: string;
  color: string;
  sequence: CourseCode[];
  insight: string;
  formulaChain: string[];
  recommendedModel: Model3DId;
  recommendedGraph: Graph2DId;
  recommendedCourse: CourseCode;
}

export const STAGE_COLUMNS = [
  { index: 0, sem: 'Semester 3', label: 'Fundamentals' },
  { index: 1, sem: 'Semester 4', label: 'Advanced Mechanics' },
  { index: 2, sem: 'Semesters 5 & 6', label: 'Structural Analysis' },
  { index: 3, sem: 'Semesters 6 & 7', label: 'Design Codes' },
] as const;

export const COURSES: CourseSpec[] = [
  {
    code: 'CE25301',
    title: 'Strength of Materials I',
    shortTitle: 'SOM I',
    semester: 'Semester 3',
    stageColumn: 0,
    stageLabel: 'Fundamentals',
    ltpc: '3-0-2-4',
    accentColor: '#0284C7',
    summary:
      'Establishes constitutive material behavior, equilibrium of determinate beams and trusses, internal stress distributions, and elastic deflection.',
    equations: [
      { label: 'Flexure', expr: 'M / I = σ / y = E / R' },
      { label: 'Shear', expr: 'τ = (V · Q) / (I · b)' },
      { label: 'Axial', expr: 'δ = (P · L) / (A · E)' },
      { label: 'Torsion', expr: 'T / J = τ / r = G · θ / L' },
    ],
    outcomes: [
      'Construct axial, shear, and bending moment diagrams for determinate beams.',
      'Evaluate normal, shear, and principal stresses using Mohr’s Circle.',
      'Compute beam slopes and deflections via Macaulay’s, Area-Moment, and Conjugate Beam methods.',
      'Determine member forces in pin-jointed plane trusses by joints and sections.',
    ],
    topics: [
      {
        id: 'som1-stress',
        title: 'Stress-strain, Hooke’s law & elastic constants',
        detail: 'Mild steel tension test, Young’s modulus E, shear modulus G, bulk modulus K, Poisson’s ratio ν.',
        model3D: 'beam_fea',
        graph2D: 'rc_vs_steel',
        pathIds: ['pathC', 'pathD'],
      },
      {
        id: 'som1-axial',
        title: 'Axial deformation & bars',
        detail: 'Uniform, tapered, and composite bars under axial force and thermal change.',
        model3D: 'euler_column',
        graph2D: 'buckling_curves',
        pathIds: ['pathD'],
      },
      {
        id: 'som1-mohr',
        title: 'Complex stress & Mohr’s circle',
        detail: '2D plane stress transformation, principal planes, maximum shear stress.',
        model3D: 'mohr_3d',
        graph2D: 'mohr_2d',
        pathIds: ['pathC'],
      },
      {
        id: 'som1-sfd',
        title: 'SFD, BMD, bending & shear stresses',
        detail: 'Cantilever, simply supported, and overhanging beams; flexural stress and shear flow.',
        model3D: 'beam_fea',
        graph2D: 'sfd_bmd',
        pathIds: ['pathA'],
      },
      {
        id: 'som1-defl',
        title: 'Deflection of beams',
        detail: 'Macaulay’s singularity functions, Area-Moment theorems, and Conjugate Beam analogy.',
        model3D: 'beam_fea',
        graph2D: 'sfd_bmd',
        pathIds: ['pathA'],
      },
      {
        id: 'som1-torsion',
        title: 'Torsion & helical springs',
        detail: 'Circular shafts in torsion, close-coiled helical springs, strain energy in shear.',
        model3D: 'mohr_3d',
        graph2D: 'mohr_2d',
        pathIds: ['pathC'],
      },
      {
        id: 'som1-truss',
        title: 'Pin-jointed plane trusses',
        detail: 'Static determinacy, method of joints, and method of sections.',
        model3D: 'space_truss',
        graph2D: 'influence_lines',
        pathIds: ['pathB'],
      },
    ],
    models: [
      { id: 'beam_fea', label: 'Beam Bending FEA', subtitle: 'Deflection & compression/tension contours' },
      { id: 'mohr_3d', label: '3D Stress Element', subtitle: 'Mohr’s circle plane rotation' },
    ],
    graphs: [
      { id: 'sfd_bmd', label: 'SFD & BMD' },
      { id: 'mohr_2d', label: 'Mohr’s Circle' },
    ],
    position: { x: 0.12, y: 0.5, z: 0.0 },
  },
  {
    code: 'CE25401',
    title: 'Strength of Materials II',
    shortTitle: 'SOM II',
    semester: 'Semester 4',
    stageColumn: 1,
    stageLabel: 'Advanced Mechanics',
    ltpc: '3-0-0-3',
    accentColor: '#0891B2',
    summary:
      'Extends mechanics into energy principles, statically indeterminate beams, column stability, pressurized cylinders, and multiaxial failure theories.',
    equations: [
      { label: 'Castigliano', expr: 'δi = ∂U / ∂Pi' },
      { label: 'Euler Load', expr: 'Pcr = π² · E · I / (K · L)²' },
      { label: 'Three-Moment', expr: 'M₁L₁ + 2M₂(L₁+L₂) + M₃L₂ = −6(A₁x₁/L₁ + A₂x₂/L₂)' },
      { label: 'von Mises', expr: 'σv = √[½((σ₁−σ₂)²+(σ₂−σ₃)²+(σ₃−σ₁)²)]' },
    ],
    outcomes: [
      'Apply Castigliano’s theorem and unit load method to find structural displacements.',
      'Solve propped cantilever, fixed, and continuous beams with Clapeyron’s theorem.',
      'Predict elastic and inelastic buckling using Euler and Rankine-Gordon formulations.',
      'Evaluate 3D stress tensors against classical ductile and brittle failure theories.',
    ],
    topics: [
      {
        id: 'som2-energy',
        title: 'Energy methods & virtual work',
        detail: 'Castigliano’s theorems, Maxwell’s reciprocal theorem, unit load formulation.',
        model3D: 'beam_fea',
        graph2D: 'sfd_bmd',
        pathIds: ['pathA'],
      },
      {
        id: 'som2-indet',
        title: 'Indeterminate beams',
        detail: 'Propped cantilever, fixed-end moments, continuous beams, theorem of three moments.',
        model3D: 'portal_frame',
        graph2D: 'stiffness_heatmap',
        pathIds: ['pathA'],
      },
      {
        id: 'som2-col',
        title: 'Columns & buckling stability',
        detail: 'Euler critical load, Rankine-Gordon curve, eccentric loading & secant formula.',
        model3D: 'euler_column',
        graph2D: 'buckling_curves',
        pathIds: ['pathD'],
      },
      {
        id: 'som2-pv',
        title: 'Thin & thick pressure vessels',
        detail: 'Lamé equations, hoop & radial stresses, spheres, compound shrinking cylinders.',
        model3D: 'thick_cylinder',
        graph2D: 'mohr_2d',
        pathIds: ['pathC'],
      },
      {
        id: 'som2-fail',
        title: '3D stress & failure theories',
        detail: 'Maximum principal stress, shear stress (Tresca), distortion energy (von Mises).',
        model3D: 'mohr_3d',
        graph2D: 'mohr_2d',
        pathIds: ['pathC'],
      },
      {
        id: 'som2-curved',
        title: 'Advanced bending (curved beams)',
        detail: 'Winkler-Bach theory, neutral axis shift, crane hooks, and ring sections.',
        model3D: 'arch_3h_2h',
        graph2D: 'sfd_bmd',
        pathIds: ['pathA'],
      },
    ],
    models: [
      { id: 'euler_column', label: 'Euler Column Buckling', subtitle: 'Mode shapes 1, 2 & 3' },
      { id: 'thick_cylinder', label: 'Thick Pressure Vessel', subtitle: 'Lamé radial & hoop stress' },
    ],
    graphs: [
      { id: 'buckling_curves', label: 'Buckling Curves' },
      { id: 'mohr_2d', label: 'Mohr’s Circle' },
    ],
    position: { x: 0.36, y: 0.52, z: 0.25 },
  },
  {
    code: 'CE3502',
    title: 'Structural Analysis I',
    shortTitle: 'SA I',
    semester: 'Semester 5',
    stageColumn: 2,
    stageLabel: 'Structural Analysis',
    ltpc: '3-0-0-3',
    accentColor: '#4F46E5',
    summary:
      'Transitions from single-element mechanics to global multi-member indeterminate systems using classical relaxation and matrix stiffness/flexibility methods.',
    equations: [
      { label: 'Slope-Defl', expr: 'MAB = MFAB + (2EI/L)(2θA + θB − 3Δ/L)' },
      { label: 'Carry-Over', expr: 'COF = 1/2  |  k = 4EI / L' },
      { label: 'Stiffness', expr: '{F} = [K] · {Δ}' },
      { label: 'Flexibility', expr: '[F]{X} + {Δ₀} = {0}' },
    ],
    outcomes: [
      'Analyze indeterminate plane and space trusses including lack of fit and temperature effects.',
      'Solve continuous beams and rigid frames using Slope Deflection and Moment Distribution.',
      'Formulate global Flexibility and Stiffness matrices for multi-DOF structural systems.',
    ],
    topics: [
      {
        id: 'sa1-truss',
        title: 'Indeterminate & space trusses',
        detail: 'Degree of static indeterminacy, tension coefficients, lack of fit, thermal stresses.',
        model3D: 'space_truss',
        graph2D: 'stiffness_heatmap',
        pathIds: ['pathB'],
      },
      {
        id: 'sa1-sdm',
        title: 'Slope Deflection Method',
        detail: 'Continuous beams, rigid frames with/without sidesway, joint equilibrium.',
        model3D: 'portal_frame',
        graph2D: 'stiffness_heatmap',
        pathIds: ['pathA'],
      },
      {
        id: 'sa1-mdm',
        title: 'Moment Distribution Method',
        detail: 'Hardy Cross stiffness factor, distribution factor, carry-over, sway correction.',
        model3D: 'portal_frame',
        graph2D: 'stiffness_heatmap',
        pathIds: ['pathA'],
      },
      {
        id: 'sa1-flex',
        title: 'Flexibility matrix method',
        detail: 'Compatibility equations, release selection, transformation matrices.',
        model3D: 'space_truss',
        graph2D: 'stiffness_heatmap',
        pathIds: ['pathB'],
      },
      {
        id: 'sa1-stiff',
        title: 'Stiffness matrix method',
        detail: 'Displacement-based equilibrium, local-to-global assembly for beams and frames.',
        model3D: 'portal_frame',
        graph2D: 'stiffness_heatmap',
        pathIds: ['pathA', 'pathB'],
      },
    ],
    models: [
      { id: 'space_truss', label: '3D Space Truss', subtitle: 'Tension & compression members' },
      { id: 'portal_frame', label: 'Portal Frame Sway', subtitle: 'Joint rotations & deflected shape' },
    ],
    graphs: [
      { id: 'stiffness_heatmap', label: 'Matrix & MDM' },
      { id: 'sfd_bmd', label: 'SFD & BMD' },
    ],
    position: { x: 0.62, y: 0.27, z: -0.22 },
  },
  {
    code: 'CE3602',
    title: 'Structural Analysis II',
    shortTitle: 'SA II',
    semester: 'Semester 6',
    stageColumn: 2,
    stageLabel: 'Structural Analysis',
    ltpc: '3-0-0-3',
    accentColor: '#7C3AED',
    summary:
      'Covers moving-load envelopes via influence lines, curved arch and cable bridge mechanics, space trusses, and rapid approximate multi-story frame analysis.',
    equations: [
      { label: 'Arch Thrust', expr: 'H = Mbeam / y_crown' },
      { label: 'Cable Shape', expr: 'y(x) = (w · x / 2H)(L − x)' },
      { label: 'Müller-Breslau', expr: 'IL(Q) ∝ δ_unit_release' },
      { label: 'Max Tension', expr: 'Tmax = √(H² + (wL/2)²)' },
    ],
    outcomes: [
      'Generate influence lines for determinate and indeterminate beams and trusses under moving loads.',
      'Analyze three-hinged, two-hinged, and fixed parabolic or circular arches.',
      'Compute tensions and bending moments in suspension cables and stiffening girders.',
      'Apply portal and cantilever methods for lateral load estimates in tall frames.',
    ],
    topics: [
      {
        id: 'sa2-ild',
        title: 'Influence lines for determinate structures',
        detail: 'Moving point loads, wheel trains, maximum shear and bending moment envelopes.',
        model3D: 'suspension_bridge',
        graph2D: 'influence_lines',
        pathIds: ['pathA'],
      },
      {
        id: 'sa2-mb',
        title: 'Müller-Breslau indeterminate IL',
        detail: 'Qualitative and quantitative influence lines for continuous beams and propped spans.',
        model3D: 'beam_fea',
        graph2D: 'influence_lines',
        pathIds: ['pathA'],
      },
      {
        id: 'sa2-arch',
        title: 'Arches (3-hinged, 2-hinged, fixed)',
        detail: 'Horizontal thrust, normal thrust, radial shear, parabolic and circular profiles.',
        model3D: 'arch_3h_2h',
        graph2D: 'influence_lines',
        pathIds: ['pathB'],
      },
      {
        id: 'sa2-susp',
        title: 'Suspension bridges & cables',
        detail: 'Parabolic cables, vertical hangers, anchor tensions, 3-hinged/2-hinged stiffening girders.',
        model3D: 'suspension_bridge',
        graph2D: 'influence_lines',
        pathIds: ['pathB'],
      },
      {
        id: 'sa2-approx',
        title: 'Approximate frame analysis',
        detail: 'Portal and cantilever methods for lateral wind/seismic drift and gravity sub-frames.',
        model3D: 'portal_frame',
        graph2D: 'stiffness_heatmap',
        pathIds: ['pathB'],
      },
    ],
    models: [
      { id: 'suspension_bridge', label: 'Suspension Bridge', subtitle: 'Cables, hangers & moving load' },
      { id: 'arch_3h_2h', label: '3-Hinged vs 2-Hinged Arch', subtitle: 'Crown hinge & thrust vectors' },
    ],
    graphs: [
      { id: 'influence_lines', label: 'Influence Lines' },
      { id: 'stiffness_heatmap', label: 'Matrix & MDM' },
    ],
    position: { x: 0.62, y: 0.74, z: 0.28 },
  },
  {
    code: 'CE25404',
    title: 'Design of Reinforced Concrete Elements',
    shortTitle: 'RC Design',
    semester: 'Semester 6/7',
    stageColumn: 3,
    stageLabel: 'Design Codes',
    ltpc: '3-0-0-3',
    codeStandard: 'IS 456:2000',
    accentColor: '#059669',
    summary:
      'Translates internal forces into ductile concrete-steel composite members following IS 456 Limit State Method across beams, slabs, columns, and foundations.',
    equations: [
      { label: 'Comp. Force', expr: 'Cu = 0.36 · fck · b · xu' },
      { label: 'Tens. Force', expr: 'Tu = 0.87 · fy · Ast' },
      { label: 'Moment Cap.', expr: 'Mu = 0.87 · fy · Ast · (d − 0.42·xu)' },
      { label: 'Axial Col.', expr: 'Pu = 0.4·fck·Ac + 0.67·fy·Asc' },
    ],
    outcomes: [
      'Contrast working stress, ultimate load, and IS 456 Limit State philosophies.',
      'Proportion singly/doubly reinforced rectangular and flanged beams with shear stirrups.',
      'Design one-way, two-way, and continuous slabs, staircases, and retaining structures.',
      'Design axially, uniaxially, and biaxially loaded columns and isolated/combined footings.',
    ],
    topics: [
      {
        id: 'rc-phil',
        title: 'Design philosophies & LSM',
        detail: 'Elastic WSM, ultimate load, partial safety factors (γm, γf), serviceability.',
        model3D: 'rc_beam',
        graph2D: 'rc_vs_steel',
        pathIds: ['pathC'],
      },
      {
        id: 'rc-beam',
        title: 'Rectangular & flanged RC beams',
        detail: 'Singly/doubly reinforced flexure, neutral axis limit xu,max/d, diagonal tension stirrups.',
        model3D: 'rc_beam',
        graph2D: 'rc_vs_steel',
        pathIds: ['pathA'],
      },
      {
        id: 'rc-slab',
        title: 'One-way, two-way & continuous slabs',
        detail: 'Moment coefficients, deflection span/depth control, torsion corner reinforcement.',
        model3D: 'rc_beam',
        graph2D: 'sfd_bmd',
        pathIds: ['pathA'],
      },
      {
        id: 'rc-col',
        title: 'RC columns (axial, uniaxial, biaxial)',
        detail: 'Short vs slender slenderness checks, P-M interaction diagrams, ties and confinement.',
        model3D: 'euler_column',
        graph2D: 'buckling_curves',
        pathIds: ['pathD'],
      },
      {
        id: 'rc-foot',
        title: 'Footings, foundations & retaining walls',
        detail: 'Isolated, combined, strap, raft footings; one-way & punching shear verification.',
        model3D: 'isolated_footing',
        graph2D: 'rc_vs_steel',
        pathIds: ['pathD'],
      },
    ],
    models: [
      { id: 'rc_beam', label: 'RC Beam Cutaway Cage', subtitle: 'Rebars, stirrups & compression block' },
      { id: 'isolated_footing', label: 'Isolated Footing', subtitle: 'Rebar mat, dowels & bearing pressure' },
    ],
    graphs: [
      { id: 'rc_vs_steel', label: 'RC vs Steel Profile' },
      { id: 'buckling_curves', label: 'Buckling Curves' },
    ],
    position: { x: 0.88, y: 0.27, z: 0.14 },
  },
  {
    code: 'CE3601',
    title: 'Design of Steel Structural Elements',
    shortTitle: 'Steel Design',
    semester: 'Semester 6/7',
    stageColumn: 3,
    stageLabel: 'Design Codes',
    ltpc: '3-0-0-3',
    codeStandard: 'IS 800:2007',
    accentColor: '#EA580C',
    summary:
      'Applies IS 800 Limit State and Plastic Design to high-ductility steel bolted/welded connections, built-up columns, plate girders, and industrial roof structures.',
    equations: [
      { label: 'Plastic Cap.', expr: 'Mp = fy · Zp' },
      { label: 'Shear Design', expr: 'Vd = (Av · fyw) / (√3 · γm0)' },
      { label: 'Shape Factor', expr: 'S = Zp / Ze  (≈1.14 for I-section)' },
      { label: 'Comp. Stress', expr: 'Pd = Ae · fcd' },
    ],
    outcomes: [
      'Detail bolted, HSFG friction-grip, welded, and eccentric gusset plate connections.',
      'Design tension members, laced/battened built-up columns, and slab/gusseted column bases.',
      'Verify laterally supported/unsupported steel beams and stiffened plate girders.',
      'Evaluate collapse loads of continuous beams and portal frames via plastic hinge analysis.',
    ],
    topics: [
      {
        id: 'st-conn',
        title: 'Bolted, welded & HSFG connections',
        detail: 'Bearing/shear bolt strength, fillet welds, eccentric moment-shear connections.',
        model3D: 'bolted_gusset',
        graph2D: 'rc_vs_steel',
        pathIds: ['pathC'],
      },
      {
        id: 'st-comp',
        title: 'Built-up columns, lacings & bases',
        detail: 'IS 800 buckling curves a–d, lacing/batten shear forces, gusseted base plates.',
        model3D: 'euler_column',
        graph2D: 'buckling_curves',
        pathIds: ['pathD'],
      },
      {
        id: 'st-beam',
        title: 'Beams & plate girders',
        detail: 'Lateral-torsional buckling, web crippling/buckling, transverse & bearing stiffeners.',
        model3D: 'beam_fea',
        graph2D: 'rc_vs_steel',
        pathIds: ['pathA'],
      },
      {
        id: 'st-ind',
        title: 'Roof trusses, purlins & gantry girders',
        detail: 'Wind load combinations, channel/angle purlins, crane surge and lateral impact.',
        model3D: 'roof_truss',
        graph2D: 'influence_lines',
        pathIds: ['pathB'],
      },
      {
        id: 'st-plastic',
        title: 'Plastic analysis & collapse load',
        detail: 'Plastic hinges, virtual work mechanism, moment redistribution in frames.',
        model3D: 'plastic_hinge',
        graph2D: 'rc_vs_steel',
        pathIds: ['pathA', 'pathC'],
      },
    ],
    models: [
      { id: 'bolted_gusset', label: 'Bolted Gusset Connection', subtitle: 'HSFG bolts joining I-beam & column' },
      { id: 'roof_truss', label: 'Industrial Roof Truss', subtitle: 'Pratt truss bays & purlins' },
      { id: 'plastic_hinge', label: 'Plastic Hinge Mechanism', subtitle: 'Collapse load factor λu' },
    ],
    graphs: [
      { id: 'rc_vs_steel', label: 'RC vs Steel Profile' },
      { id: 'buckling_curves', label: 'Buckling Curves' },
    ],
    position: { x: 0.88, y: 0.74, z: -0.18 },
  },
];

export const COURSE_MAP: Record<CourseCode, CourseSpec> = COURSES.reduce(
  (acc, course) => {
    acc[course.code] = course;
    return acc;
  },
  {} as Record<CourseCode, CourseSpec>,
);

export const LEARNING_PATHS: LearningPathSpec[] = [
  {
    id: 'pathA',
    shortLabel: 'Path A · Beams',
    title: 'Beam Behavior & Flexure/Shear Flow',
    color: '#0284C7',
    sequence: ['CE25301', 'CE25401', 'CE3502', 'CE3602', 'CE25404', 'CE3601'],
    insight:
      'Fundamental bending stress (M/I = σ/y) evolves into indeterminate analysis, moving-load envelopes, concrete cracked-section limit-state design, and steel plastic hinge capacity.',
    formulaChain: ['M/I = σ/y', '3-Moment', '2EI/L(2θA+θB)', 'IL(Mx)', '0.36 fck b xu', 'Mp = fy·Zp'],
    recommendedModel: 'rc_beam',
    recommendedGraph: 'sfd_bmd',
    recommendedCourse: 'CE25404',
  },
  {
    id: 'pathB',
    shortLabel: 'Path B · Trusses & Bridges',
    title: 'Truss, Frame & Bridge Flow',
    color: '#7C3AED',
    sequence: ['CE25301', 'CE3502', 'CE3602', 'CE3601'],
    insight:
      'Moves from 2D method of joints through 3D matrix stiffness analysis and curved arch/cable systems directly into real-world industrial steel roof trusses and gantry girders.',
    formulaChain: ['ΣFx = 0', '{F} = [K]{Δ}', 'H = M / y', 'Pd = Ae·fcd'],
    recommendedModel: 'suspension_bridge',
    recommendedGraph: 'influence_lines',
    recommendedCourse: 'CE3602',
  },
  {
    id: 'pathC',
    shortLabel: 'Path C · Stress & Failure',
    title: 'Stress, Failure & Material Selection Flow',
    color: '#059669',
    sequence: ['CE25301', 'CE25401', 'CE25404', 'CE3601'],
    insight:
      'Connects micro-scale Mohr’s circle stress transformations and 3D yield criteria directly to partial safety factors and failure limit states in IS 456 and IS 800.',
    formulaChain: ['σ = E·ε', 'σv (von Mises)', 'γm, γf LSM', 'HSFG / Mp'],
    recommendedModel: 'mohr_3d',
    recommendedGraph: 'mohr_2d',
    recommendedCourse: 'CE25401',
  },
  {
    id: 'pathD',
    shortLabel: 'Path D · Columns & Footings',
    title: 'Column & Foundation Load Paths',
    color: '#EA580C',
    sequence: ['CE25301', 'CE25401', 'CE25404', 'CE3601'],
    insight:
      'Follows axial load from simple elastic shortening through Euler/Rankine slenderness buckling into biaxially loaded RC columns, pad footings, and laced steel stanchions.',
    formulaChain: ['δ = PL/AE', 'Pcr = π²EI/(KL)²', 'Pu (IS 456)', 'fcd (IS 800)'],
    recommendedModel: 'euler_column',
    recommendedGraph: 'buckling_curves',
    recommendedCourse: 'CE25401',
  },
];

export const CURRICULUM_LINKS: CurriculumLink[] = [
  {
    id: 'l-som1-som2-beam',
    from: 'CE25301',
    to: 'CE25401',
    pathIds: ['pathA', 'pathC', 'pathD'],
    label: 'Stress & deflection → Indeterminacy & buckling',
    mechanism: 'M/I, Hooke’s law, and Mohr’s circle expand into energy theorems, Euler buckling, and 3D failure criteria.',
  },
  {
    id: 'l-som1-sa1-truss',
    from: 'CE25301',
    to: 'CE3502',
    pathIds: ['pathB'],
    label: 'Plane trusses → 3D Space & Matrix Analysis',
    mechanism: 'Method of joints scales into indeterminate truss compatibility and global [K]{Δ} formulations.',
  },
  {
    id: 'l-som2-sa1-indet',
    from: 'CE25401',
    to: 'CE3502',
    pathIds: ['pathA'],
    label: 'Fixed beams → Slope Deflection & MDM',
    mechanism: 'Three-moment continuity generalizes to rotational stiffness (4EI/L) and sway moment distribution.',
  },
  {
    id: 'l-som2-sa2-arch',
    from: 'CE25401',
    to: 'CE3602',
    pathIds: ['pathB'],
    label: 'Curved beams & energy → Arches & Cables',
    mechanism: 'Virtual work and strain energy formulate redundant thrust H in two-hinged arches and suspension cables.',
  },
  {
    id: 'l-sa1-sa2-il',
    from: 'CE3502',
    to: 'CE3602',
    pathIds: ['pathA', 'pathB'],
    label: 'Stiffness & frames → Moving Loads & IL',
    mechanism: 'Global frame equilibrium powers Müller-Breslau influence lines and approximate wind-frame methods.',
  },
  {
    id: 'l-sa1-rc',
    from: 'CE3502',
    to: 'CE25404',
    pathIds: ['pathA'],
    label: 'Continuous moments → RC Beams & Slabs',
    mechanism: 'Factored BMD/SFD envelopes size longitudinal steel, shear stirrups, and continuous RC slabs.',
  },
  {
    id: 'l-sa2-rc',
    from: 'CE3602',
    to: 'CE25404',
    pathIds: ['pathA'],
    label: 'Moving-load IL → Bridge & Slab Design',
    mechanism: 'Critical live-load placements govern maximum factored bending and punching shear under IS 456.',
  },
  {
    id: 'l-sa2-steel',
    from: 'CE3602',
    to: 'CE3601',
    pathIds: ['pathA', 'pathB'],
    label: 'Trusses & IL → Roof Trusses & Gantries',
    mechanism: 'Influence lines and space-truss actions drive steel gantry girder, purlin, and industrial truss sizing.',
  },
  {
    id: 'l-sa1-steel',
    from: 'CE3502',
    to: 'CE3601',
    pathIds: ['pathB'],
    label: 'Frame stiffness → Portal Plastic Design',
    mechanism: 'Rigid-joint frame forces inform moment connections, sway stability, and plastic hinge redistribution.',
  },
  {
    id: 'l-som2-rc',
    from: 'CE25401',
    to: 'CE25404',
    pathIds: ['pathC', 'pathD'],
    label: 'Failure theories & Euler → IS 456 Columns',
    mechanism: 'Slenderness checks, P-M interaction curves, and concrete stress blocks derive from multiaxial mechanics.',
  },
  {
    id: 'l-som2-steel',
    from: 'CE25401',
    to: 'CE3601',
    pathIds: ['pathC', 'pathD'],
    label: 'von Mises & Buckling → IS 800 Steel',
    mechanism: 'Distortion energy yields the √3 shear factor; Euler-Rankine logic calibrates IS 800 buckling curves a–d.',
  },
];

export const ALL_MODELS: { id: Model3DId; label: string; course: CourseCode; subtitle: string }[] =
  COURSES.flatMap((course) =>
    course.models.map((m) => ({ ...m, course: course.code })),
  );

export const ALL_GRAPHS: { id: Graph2DId; label: string; subtitle: string; primaryCourse: CourseCode }[] = [
  { id: 'sfd_bmd', label: 'SFD & BMD', subtitle: 'Shear & bending moment diagrams', primaryCourse: 'CE25301' },
  { id: 'mohr_2d', label: 'Mohr’s Circle', subtitle: '2D stress transformation', primaryCourse: 'CE25301' },
  { id: 'buckling_curves', label: 'Buckling Curves', subtitle: 'Euler vs Rankine-Gordon', primaryCourse: 'CE25401' },
  { id: 'stiffness_heatmap', label: 'Matrix & MDM', subtitle: 'Stiffness [K] & carry-over', primaryCourse: 'CE3502' },
  { id: 'influence_lines', label: 'Influence Lines', subtitle: 'Moving load & Müller-Breslau', primaryCourse: 'CE3602' },
  { id: 'rc_vs_steel', label: 'RC vs Steel Profile', subtitle: 'IS 456 block vs IS 800 plastic hinge', primaryCourse: 'CE25404' },
];

export const STARTER_QUESTIONS = [
  'How does Macaulay’s method in CE25301 connect to Slope Deflection in CE3502 and RC slab design in CE25404?',
  'Compare 3D failure differences between an RC column (IS 456) and a Steel column (IS 800).',
  'Trace how Mohr’s Circle and von Mises criteria determine steel shear design and bolted connections.',
  'How do Influence Lines in CE3602 guide steel gantry girder design in CE3601?',
];
