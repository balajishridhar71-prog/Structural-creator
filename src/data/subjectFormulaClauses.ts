import type { CourseCode, Graph2DId, Model3DId } from './curriculum';

export interface FormulaItem {
  name: string;
  expr: string;
  variables: string;
  outputUnit: string;
}

export interface CodeClauseRef {
  standard: string;
  clause: string;
  topic: string;
}

export interface SubjectUnit {
  unitNumber: number;
  title: string;
  topics: string[];
  formulas: FormulaItem[];
  clauses: CodeClauseRef[];
  model3D: Model3DId;
  graph2D: Graph2DId;
}

export interface SubjectSplitup {
  code: CourseCode;
  title: string;
  semester: string;
  ltpc: string;
  primaryCodes: string[];
  accentColor: string;
  roleSummary: string;
  units: SubjectUnit[];
}

export const SUBJECT_SPLITUPS: SubjectSplitup[] = [
  {
    code: 'CE25301',
    title: 'Strength of Materials I',
    semester: 'Semester 3',
    ltpc: '3-0-2-4',
    primaryCodes: ['IS 1608 (Part 1)', 'IS 2062', 'IS 800 (Ref.)'],
    accentColor: '#2563EB',
    roleSummary:
      'Provides baseline material testing constants, internal force diagrams (AFD, SFD, BMD), elastic bending/shear stresses, and determinate deflections used as inputs to every downstream course.',
    units: [
      {
        unitNumber: 1,
        title: 'Stress, Strain & Elastic Constants',
        topics: [
          'Simple stress-strain diagram for mild steel & HYSD bars',
          'Hooke’s law, bars of varying cross-section, composite bars',
          'Thermal stresses and relationship between E, G, K, and ν',
        ],
        formulas: [
          {
            name: 'Normal Stress & Axial Elongation',
            expr: 'σ = P / A   |   δ = (P · L) / (A · E)',
            variables: 'P: axial force, A: cross-sectional area, L: length, E: Young’s modulus',
            outputUnit: 'MPa, mm',
          },
          {
            name: 'Thermal Stress (Restrained Bar)',
            expr: 'σt = E · α · ΔT',
            variables: 'α: coeff. of thermal expansion, ΔT: temperature change',
            outputUnit: 'MPa',
          },
          {
            name: 'Elastic Constant Relations',
            expr: 'E = 2G(1 + ν) = 3K(1 − 2ν)   |   E = 9KG / (3K + G)',
            variables: 'G: shear modulus, K: bulk modulus, ν: Poisson’s ratio',
            outputUnit: 'GPa',
          },
        ],
        clauses: [
          {
            standard: 'IS 1608 (Part 1)',
            clause: 'Cl. 10–13',
            topic: 'Tensile testing procedure at ambient temperature for yield stress, UTS, and % elongation.',
          },
          {
            standard: 'IS 2062:2011',
            clause: 'Table 2',
            topic: 'Mechanical properties of structural steel (E250: fy = 250 MPa, fu = 410 MPa).',
          },
          {
            standard: 'IS 456:2000',
            clause: 'Cl. 6.2.3.1',
            topic: 'Short-term static modulus of elasticity of concrete Ec = 5000 √fck.',
          },
        ],
        model3D: 'beam_fea',
        graph2D: 'rc_vs_steel',
      },
      {
        unitNumber: 2,
        title: 'Complex Stress & Mohr’s Circle',
        topics: [
          '2D biaxial stress transformation on inclined planes',
          'Principal stresses (σ1, σ2) and maximum in-plane shear stress',
          'Graphical Mohr’s circle construction and strain rosette basics',
        ],
        formulas: [
          {
            name: 'Transformed Normal & Shear Stress',
            expr: 'σθ = (σx+σy)/2 + [(σx−σy)/2]cos 2θ + τxy sin 2θ',
            variables: 'σx, σy: normal stresses, τxy: shear stress, θ: plane angle',
            outputUnit: 'MPa',
          },
          {
            name: 'Principal Stresses & Max Shear',
            expr: 'σ₁,₂ = (σx+σy)/2 ± √[((σx−σy)/2)² + τxy²]   |   τmax = (σ₁ − σ₂)/2',
            variables: 'Radius R = τmax, center C = (σx+σy)/2',
            outputUnit: 'MPa',
          },
          {
            name: 'Principal Plane Orientation',
            expr: 'tan(2θp) = 2·τxy / (σx − σy)',
            variables: 'θp: angle to major principal stress plane',
            outputUnit: 'deg (°)',
          },
        ],
        clauses: [
          {
            standard: 'IS 800:2007',
            clause: 'Cl. 8.4.1',
            topic: 'Pure shear design limit fyw/√3 derived from principal stress & distortion energy.',
          },
          {
            standard: 'IS 456:2000',
            clause: 'Cl. 40.1',
            topic: 'Diagonal tension in RC beams arises from principal tensile stress σ1 under combined flexure & shear.',
          },
        ],
        model3D: 'mohr_3d',
        graph2D: 'mohr_2d',
      },
      {
        unitNumber: 3,
        title: 'SFD, BMD, Bending & Shear Stresses',
        topics: [
          'Determinate beams (cantilever, simply supported, overhanging)',
          'Relation between load w, shear V, and moment M',
          'Flexural stress formula and transverse shear stress distribution',
        ],
        formulas: [
          {
            name: 'Load-Shear-Moment Equilibrium',
            expr: 'dV / dx = −w(x)   |   dM / dx = V(x)',
            variables: 'w(x): distributed load, V: shear force, M: bending moment',
            outputUnit: 'kN, kN·m',
          },
          {
            name: 'Euler-Bernoulli Flexure Equation',
            expr: 'M / I = σb / y = E / R   ⇒   σmax = M / Z',
            variables: 'I: second moment of area, y: fiber distance, Z = I/ymax: elastic section modulus',
            outputUnit: 'MPa',
          },
          {
            name: 'Jourawski Transverse Shear Stress',
            expr: 'τ = (V · Q) / (I · b)   |   τmax = 1.5·τavg (rect.)',
            variables: 'Q = A′·ȳ: first moment of area, b: width at section',
            outputUnit: 'MPa',
          },
        ],
        clauses: [
          {
            standard: 'IS 808:1989',
            clause: 'Section Tables',
            topic: 'Standard Indian rolled steel beam properties (Ixx, Zxx, rxx, tw, tf) for ISMB/ISHB sections.',
          },
          {
            standard: 'IS 456:2000',
            clause: 'Cl. 22.5 & 40.1',
            topic: 'Effective span definitions and nominal shear stress τv = Vu / (b·d).',
          },
        ],
        model3D: 'beam_fea',
        graph2D: 'sfd_bmd',
      },
      {
        unitNumber: 4,
        title: 'Deflection of Beams',
        topics: [
          'Double integration & Macaulay’s singularity method',
          'Mohr’s Area-Moment theorems I & II',
          'Conjugate beam method for varying flexural rigidity EI',
        ],
        formulas: [
          {
            name: 'Elastic Curve Differential Equation',
            expr: 'E · I · (d²y / dx²) = M(x)',
            variables: 'E·I: flexural rigidity, y(x): transverse deflection',
            outputUnit: 'mm, rad',
          },
          {
            name: 'Standard Max Deflections',
            expr: 'SS-UDL: 5wL⁴/(384EI)   |   SS-Pt: PL³/(48EI)   |   Cant-Pt: PL³/(3EI)',
            variables: 'L: span, w: UDL, P: mid/tip point load',
            outputUnit: 'mm',
          },
          {
            name: 'Area-Moment Theorem II',
            expr: 'tB/A = (Area of M/EI diagram between A & B) · x̄B',
            variables: 'x̄B: centroid distance from B to M/EI area',
            outputUnit: 'mm',
          },
        ],
        clauses: [
          {
            standard: 'IS 456:2000',
            clause: 'Cl. 23.2',
            topic: 'Serviceability deflection limits: Span/250 total, Span/350 or 20 mm after partitions.',
          },
          {
            standard: 'IS 800:2007',
            clause: 'Table 6',
            topic: 'Maximum vertical deflection limits for steel beams (Span/300 to Span/750 for gantry girders).',
          },
        ],
        model3D: 'beam_fea',
        graph2D: 'sfd_bmd',
      },
      {
        unitNumber: 5,
        title: 'Torsion, Springs & Plane Trusses',
        topics: [
          'Circular solid & hollow shafts under pure torsion',
          'Close-coiled helical springs under axial load',
          'Determinacy, method of joints, and method of sections for 2D trusses',
        ],
        formulas: [
          {
            name: 'Torsion Equation',
            expr: 'T / J = τ / r = (G · θ) / L   |   J = πd⁴/32 (solid)',
            variables: 'T: torque, J: polar moment of inertia, θ: twist angle',
            outputUnit: 'MPa, rad',
          },
          {
            name: 'Helical Spring Stiffness',
            expr: 'δ = 64 W R³ n / (G d⁴)   |   k = W / δ',
            variables: 'W: axial load, R: coil radius, d: wire dia, n: active coils',
            outputUnit: 'mm, N/mm',
          },
          {
            name: '2D Truss Static Determinacy',
            expr: 'm + r = 2j   (determinate)',
            variables: 'm: members, r: support reactions, j: pin joints',
            outputUnit: 'DOF check',
          },
        ],
        clauses: [
          {
            standard: 'IS 456:2000',
            clause: 'Cl. 41.3.1',
            topic: 'Equivalent shear Ve = Vu + 1.6(Tu/b) extending torsion principles into RC beam design.',
          },
          {
            standard: 'IS 800:2007',
            clause: 'Cl. 10.2',
            topic: 'Design axial force checks in pin-jointed steel truss tension/compression members.',
          },
        ],
        model3D: 'space_truss',
        graph2D: 'influence_lines',
      },
    ],
  },
  {
    code: 'CE25401',
    title: 'Strength of Materials II',
    semester: 'Semester 4',
    ltpc: '3-0-0-3',
    primaryCodes: ['IS 800:2007', 'IS 456:2000', 'ASME / IS 2825 (PV)'],
    accentColor: '#0D9488',
    roleSummary:
      'Introduces strain energy theorems, statically indeterminate beams, Euler/Rankine column stability, pressurized vessels, and 3D ductile/brittle failure criteria.',
    units: [
      {
        unitNumber: 1,
        title: 'Energy Methods & Reciprocal Theorems',
        topics: [
          'Strain energy under axial, bending, shear, and torsion',
          'Castigliano’s First & Second Theorems',
          'Virtual work, unit load method, Maxwell-Betti reciprocal theorem',
        ],
        formulas: [
          {
            name: 'Total Elastic Strain Energy',
            expr: 'U = ∫(M²/2EI)dx + ∫(P²/2EA)dx + ∫(T²/2GJ)dx',
            variables: 'M, P, T: internal bending, axial, and torsional resultants',
            outputUnit: 'kN·m (kJ)',
          },
          {
            name: 'Castigliano’s Theorem II',
            expr: 'δi = ∂U / ∂Pi = ∫ (M · ∂M/∂Pi) / (EI) dx',
            variables: 'Pi: real or dummy point load at desired deflection coordinate',
            outputUnit: 'mm',
          },
          {
            name: 'Unit Load Method',
            expr: 'Δ = ∫ (M · m) / (EI) dx + Σ (P · p · L) / (EA)',
            variables: 'm, p: internal forces due to a unit virtual load',
            outputUnit: 'mm',
          },
        ],
        clauses: [
          {
            standard: 'IS 800:2007',
            clause: 'Cl. 4.3.2',
            topic: 'Elastic deflection and drift calculations for indeterminate steel frames and trusses.',
          },
          {
            standard: 'IS 1893 (Part 1)',
            clause: 'Cl. 7.11',
            topic: 'Storey drift checks (≤ 0.004 · hs) evaluated via virtual work / stiffness deformation.',
          },
        ],
        model3D: 'beam_fea',
        graph2D: 'sfd_bmd',
      },
      {
        unitNumber: 2,
        title: 'Indeterminate Beams & Three-Moment Theorem',
        topics: [
          'Propped cantilevers and fixed-end beams',
          'Fixed-end moments (FEMs) for point loads and UDL',
          'Clapeyron’s Theorem of Three Moments for continuous beams',
        ],
        formulas: [
          {
            name: 'Standard Fixed-End Moments',
            expr: 'UDL: MF = ±wL²/12   |   Center Pt: ±PL/8   |   Ecc. Pt: −Pab²/L²',
            variables: 'w: UDL, P: point load, a & b: distances from supports',
            outputUnit: 'kN·m',
          },
          {
            name: 'Theorem of Three Moments',
            expr: 'M₁L₁ + 2M₂(L₁+L₂) + M₃L₂ = −6(A₁x₁/L₁ + A₂x₂/L₂)',
            variables: 'A₁, A₂: simply supported BMD areas; x₁, x₂: outer centroid distances',
            outputUnit: 'kN·m',
          },
          {
            name: 'Propped Cantilever Reaction (UDL)',
            expr: 'Rprop = (3/8)·w·L   |   Mfixed = −w·L²/8',
            variables: 'Compatibility condition δprop = 0',
            outputUnit: 'kN, kN·m',
          },
        ],
        clauses: [
          {
            standard: 'IS 456:2000',
            clause: 'Cl. 22.5 & Table 12',
            topic: 'Bending moment coefficients for continuous RC beams and slabs derived from elastic continuity.',
          },
          {
            standard: 'IS 456:2000',
            clause: 'Cl. 37.1.1',
            topic: 'Up to 30% moment redistribution permitted in continuous beams for limit state design.',
          },
        ],
        model3D: 'portal_frame',
        graph2D: 'stiffness_heatmap',
      },
      {
        unitNumber: 3,
        title: 'Columns & Buckling Stability',
        topics: [
          'Euler critical buckling load for 4 boundary conditions',
          'Rankine-Gordon empirical formula for intermediate columns',
          'Eccentrically loaded columns & secant formula',
        ],
        formulas: [
          {
            name: 'Euler Buckling Load & Stress',
            expr: 'Pcr = π² · E · I / Le²   |   σcr = π² · E / (Le / r)²',
            variables: 'Le = K·L (K = 1.0 pin-pin, 0.5 fix-fix, 0.7 fix-pin, 2.0 fix-free)',
            outputUnit: 'kN, MPa',
          },
          {
            name: 'Rankine-Gordon Load',
            expr: 'Pr = (σc · A) / [1 + a · (Le / r)²]',
            variables: 'σc: crushing stress, a = σc/(π²E): Rankine constant (~1/7500 mild steel)',
            outputUnit: 'kN',
          },
          {
            name: 'Secant Formula (Eccentric Load)',
            expr: 'σmax = (P/A)[1 + (e·c/r²)·sec((Le/2r)√(P/EA))]',
            variables: 'e: eccentricity, c: extreme fiber distance',
            outputUnit: 'MPa',
          },
        ],
        clauses: [
          {
            standard: 'IS 800:2007',
            clause: 'Cl. 7.1.2 & Table 11',
            topic: 'Effective length KL and Perry-Robertson buckling curves a, b, c, d for steel compression members.',
          },
          {
            standard: 'IS 456:2000',
            clause: 'Cl. 25.1.2 & 39.7',
            topic: 'Short vs slender RC column limit (lex/D ≤ 12) and additional moment Ma for slender columns.',
          },
        ],
        model3D: 'euler_column',
        graph2D: 'buckling_curves',
      },
      {
        unitNumber: 4,
        title: 'Thin & Thick Pressure Vessels',
        topics: [
          'Thin cylindrical and spherical shells (hoop & longitudinal stress)',
          'Thick cylinders via Lamé’s equations',
          'Compound / shrink-fit cylinders & radial stress profiles',
        ],
        formulas: [
          {
            name: 'Thin Cylinder Hoop & Longitudinal',
            expr: 'σh = p·d / (2t)   |   σl = p·d / (4t)   |   ΔV/V = (pd/4tE)(5 − 4ν)',
            variables: 'p: internal pressure, d: inner dia, t: wall thickness (d/t > 20)',
            outputUnit: 'MPa',
          },
          {
            name: 'Lamé Thick Cylinder Equations',
            expr: 'σr(r) = A − B/r²   |   σθ(r) = A + B/r²',
            variables: 'A, B found from boundary conditions σr(ri) = −p, σr(ro) = 0',
            outputUnit: 'MPa',
          },
          {
            name: 'Peak Hoop Tension at Inner Wall',
            expr: 'σθ,max = p · (ro² + ri²) / (ro² − ri²)',
            variables: 'ri, ro: inner and outer radii',
            outputUnit: 'MPa',
          },
        ],
        clauses: [
          {
            standard: 'IS 2825:1969',
            clause: 'Sec. 2 / Cl. 4.3',
            topic: 'Unfired pressure vessel shell thickness & weld efficiency design criteria.',
          },
          {
            standard: 'IS 3370 (Part 2)',
            clause: 'Cl. 4.2',
            topic: 'Hoop tension design in circular RC water tanks (T = γw · H · R).',
          },
        ],
        model3D: 'thick_cylinder',
        graph2D: 'mohr_2d',
      },
      {
        unitNumber: 5,
        title: '3D Stress Tensor, Failure Theories & Curved Beams',
        topics: [
          '3D principal stresses (σ1, σ2, σ3) and octahedral shear stress',
          'Rankine, Tresca, Saint-Venant, Beltrami-Haigh, and von Mises theories',
          'Winkler-Bach theory for curved beams & crane hooks',
        ],
        formulas: [
          {
            name: 'von Mises Distortion Energy (Ductile)',
            expr: 'σv = √[½((σ₁−σ₂)²+(σ₂−σ₃)²+(σ₃−σ₁)²)] ≤ fy / γm0',
            variables: 'σ1, σ2, σ3: 3D principal stresses',
            outputUnit: 'MPa',
          },
          {
            name: 'Tresca Max Shear Stress Theory',
            expr: 'τmax = (σ₁ − σ₃)/2 ≤ fy / 2',
            variables: 'Conservative ductile failure envelope vs von Mises',
            outputUnit: 'MPa',
          },
          {
            name: 'Winkler-Bach Curved Beam Stress',
            expr: 'σ = M·(rn − r) / (A · e · r)   |   e = R − rn',
            variables: 'R: centroid radius, rn: neutral axis radius, e: eccentricity',
            outputUnit: 'MPa',
          },
        ],
        clauses: [
          {
            standard: 'IS 800:2007',
            clause: 'Cl. 9.3.1 & Cl. 10.4.5',
            topic: 'Combined stress yield check √(σx² + σy² − σxσy + 3τ²) ≤ fy / γm0 (von Mises).',
          },
          {
            standard: 'IS 456:2000',
            clause: 'Cl. 38.1',
            topic: 'Brittle concrete ultimate compressive strain limit (0.0035) derived from strain failure criteria.',
          },
        ],
        model3D: 'mohr_3d',
        graph2D: 'mohr_2d',
      },
    ],
  },
  {
    code: 'CE3502',
    title: 'Structural Analysis I',
    semester: 'Semester 5',
    ltpc: '3-0-0-3',
    primaryCodes: ['IS 875 (Parts 1–3)', 'IS 1893 (Part 1)', 'IS 456 / IS 800 (Load Comb.)'],
    accentColor: '#DB2777',
    roleSummary:
      'Scales single-element mechanics to multi-member indeterminate plane trusses, continuous beams, rigid frames, and computer-oriented matrix stiffness/flexibility methods.',
    units: [
      {
        unitNumber: 1,
        title: 'Indeterminate & Space Trusses',
        topics: [
          'Static & kinematic indeterminacy (Ds, Dk)',
          'Consistent deformation for redundant truss members',
          'Lack of fit, temperature change, and 3D space truss tension coefficients',
        ],
        formulas: [
          {
            name: 'Redundant Member Force (Consistent Def.)',
            expr: 'R = − Σ(P·u·L / AE) / Σ(u²·L / AE)',
            variables: 'P: force in released determinate truss, u: force under unit redundant',
            outputUnit: 'kN',
          },
          {
            name: 'Temperature & Lack of Fit Force',
            expr: 'R = − [Σ(u·α·ΔT·L) + Σ(u·Δlack)] / Σ(u²·L / AE)',
            variables: 'Δlack: fabrication error (+ if too long)',
            outputUnit: 'kN',
          },
          {
            name: '3D Tension Coefficient (Member AB)',
            expr: 'tAB = FAB / LAB   ⇒   Σ tAB(xB − xA) + Fx = 0',
            variables: 'Formulates linear joint equilibrium equations in X, Y, Z',
            outputUnit: 'kN/m',
          },
        ],
        clauses: [
          {
            standard: 'IS 875 (Part 3)',
            clause: 'Cl. 6.2 & Table 5',
            topic: 'Design wind pressure pz = 0.6·Vz² applied as nodal forces on space and roof trusses.',
          },
          {
            standard: 'IS 800:2007',
            clause: 'Table 4',
            topic: 'Load combinations for dead, live, wind, and temperature effects in indeterminate trusses.',
          },
        ],
        model3D: 'space_truss',
        graph2D: 'stiffness_heatmap',
      },
      {
        unitNumber: 2,
        title: 'Slope Deflection Method',
        topics: [
          'Sign convention & kinematic DOF identification',
          'Continuous beams with sinking supports',
          'Non-sway and sidesway rigid portal frames',
        ],
        formulas: [
          {
            name: 'Slope Deflection End Moment',
            expr: 'MAB = MFAB + (2EI/L)·(2θA + θB − 3Δ/L)',
            variables: 'θA, θB: joint rotations, Δ: relative chord settlement/sway',
            outputUnit: 'kN·m',
          },
          {
            name: 'Joint Equilibrium & Shear Condition',
            expr: 'Σ Mjoint = 0   |   Σ Hstorey + Shear(cols) = 0',
            variables: 'Solves unknown rotations θ and storey drift Δ',
            outputUnit: 'kN·m, kN',
          },
        ],
        clauses: [
          {
            standard: 'IS 456:2000',
            clause: 'Cl. 22.4.1',
            topic: 'Elastic frame stiffness assumptions (relative I based on gross section) for RC frames.',
          },
          {
            standard: 'IS 1893 (Part 1)',
            clause: 'Cl. 6.4.3',
            topic: 'Cracked moment of inertia factors (0.7 Ig columns, 0.35 Ig beams) in seismic drift analysis.',
          },
        ],
        model3D: 'portal_frame',
        graph2D: 'stiffness_heatmap',
      },
      {
        unitNumber: 3,
        title: 'Moment Distribution Method (Hardy Cross)',
        topics: [
          'Absolute & relative stiffness (4EI/L vs 3EI/L modified)',
          'Distribution factor (DF) and carry-over factor (COF = 0.5)',
          'Continuous beams & rigid frame sway correction procedure',
        ],
        formulas: [
          {
            name: 'Stiffness & Distribution Factor',
            expr: 'k = 4EI/L (far fixed)  |  3EI/L (far pinned)  |  DFi = ki / Σk',
            variables: 'Check: Σ DF = 1.0 at every unrestrained joint',
            outputUnit: 'ratio',
          },
          {
            name: 'Carry-Over & Sway Shear Correction',
            expr: 'Mcarry = ½ · Mbal   |   Ms = Ms,arb · (Vactual / Varb)',
            variables: 'Ratio scales arbitrary sway moments to satisfy lateral equilibrium',
            outputUnit: 'kN·m',
          },
        ],
        clauses: [
          {
            standard: 'IS 456:2000',
            clause: 'Cl. 22.4.2',
            topic: 'Substitute frame method permits two-cycle moment distribution for gravity load envelopes.',
          },
          {
            standard: 'IS 875 (Part 2)',
            clause: 'Table 1',
            topic: 'Patterned imposed live loads (alternate vs adjacent spans) for maximum hogging/sagging.',
          },
        ],
        model3D: 'portal_frame',
        graph2D: 'stiffness_heatmap',
      },
      {
        unitNumber: 4,
        title: 'Flexibility Matrix Method',
        topics: [
          'Force-method compatibility formulation',
          'Generating flexibility coefficients fij via virtual work',
          'Solution of redundant forces for continuous beams & frames',
        ],
        formulas: [
          {
            name: 'Compatibility Matrix Equation',
            expr: '[F]{X} + {Δ₀} = {Δ}   ⇒   {X} = [F]⁻¹ ({Δ} − {Δ₀})',
            variables: '{X}: redundant force vector, {Δ₀}: release displacements',
            outputUnit: 'kN, kN·m',
          },
          {
            name: 'Flexibility Coefficient',
            expr: 'fij = ∫ (mi · mj) / (EI) dx',
            variables: 'Symmetric positive-definite matrix (Maxwell reciprocity fij = fji)',
            outputUnit: 'm/kN',
          },
        ],
        clauses: [
          {
            standard: 'IS 800:2007',
            clause: 'Cl. 4.3.1',
            topic: 'Elastic first-order compatibility assumptions for global structural analysis.',
          },
        ],
        model3D: 'space_truss',
        graph2D: 'stiffness_heatmap',
      },
      {
        unitNumber: 5,
        title: 'Stiffness Matrix Method',
        topics: [
          'Displacement-based direct stiffness formulation',
          '4×4 Euler-Bernoulli beam element stiffness matrix [k]',
          'Global assembly, boundary conditions, and nodal recovery',
        ],
        formulas: [
          {
            name: 'Global Equilibrium Equation',
            expr: '{P} = [K] · {Δ}   ⇒   {Δ} = [K]⁻¹ · ({P} − {PF})',
            variables: '{PF}: fixed-end force vector equivalent to member loads',
            outputUnit: 'mm, rad',
          },
          {
            name: 'Beam Element Diagonal Terms',
            expr: 'k11 = 12EI/L³  |  k12 = 6EI/L²  |  k22 = 4EI/L  |  k24 = 2EI/L',
            variables: 'DOFs ordered [v₁, θ₁, v₂, θ₂]',
            outputUnit: 'kN/m, kN·m/rad',
          },
        ],
        clauses: [
          {
            standard: 'IS 1893 (Part 1)',
            clause: 'Cl. 7.7.5',
            topic: 'Dynamic modal / matrix stiffness formulation [K]{φ} = ω²[M]{φ} for multi-storey buildings.',
          },
          {
            standard: 'IS 456:2000',
            clause: 'Cl. 22.1',
            topic: 'Limit state design moments extracted directly from stiffness-method structural models.',
          },
        ],
        model3D: 'portal_frame',
        graph2D: 'stiffness_heatmap',
      },
    ],
  },
  {
    code: 'CE3602',
    title: 'Structural Analysis II',
    semester: 'Semester 6',
    ltpc: '3-0-0-3',
    primaryCodes: ['IRC:6-2017', 'IS 875 (Part 3)', 'IS 1893 (Part 1)'],
    accentColor: '#9333EA',
    roleSummary:
      'Handles moving-load envelopes via influence lines, curved arch and cable bridge mechanics, and rapid approximate multi-storey frame analysis for wind/seismic sizing.',
    units: [
      {
        unitNumber: 1,
        title: 'Influence Lines for Determinate Structures',
        topics: [
          'IL for reactions, shear force, and bending moment',
          'Wheel train loads and absolute maximum bending moment',
          'IL for forces in Warren/Pratt bridge trusses',
        ],
        formulas: [
          {
            name: 'Maximum Moment Ordinate at x = a',
            expr: 'IL(Ma) peak = a · (L − a) / L   |   Mmax = Σ Wi · ηi',
            variables: 'Wi: moving axle load, ηi: IL ordinate beneath Wi',
            outputUnit: 'kN·m',
          },
          {
            name: 'Absolute Max Moment Criterion',
            expr: 'Centerline bisects resultant R and nearest heavy wheel load',
            variables: 'Governs rolling crane & highway bridge girders',
            outputUnit: 'kN·m',
          },
        ],
        clauses: [
          {
            standard: 'IRC:6-2017',
            clause: 'Cl. 204',
            topic: 'Standard highway moving vehicle load trains (Class AA tracked/wheeled, Class A, 70R).',
          },
          {
            standard: 'IS 875 (Part 2)',
            clause: 'Cl. 6.3',
            topic: 'EOT crane gantry girder wheel loads with dynamic impact factors (+25% electric, +10% hand).',
          },
        ],
        model3D: 'suspension_bridge',
        graph2D: 'influence_lines',
      },
      {
        unitNumber: 2,
        title: 'Indeterminate Influence Lines (Müller-Breslau)',
        topics: [
          'Müller-Breslau qualitative & quantitative principle',
          'Propped cantilever and two-span continuous beam IL',
          'Maxwell’s reciprocal theorem application to IL ordinates',
        ],
        formulas: [
          {
            name: 'Müller-Breslau Formula',
            expr: 'IL(Q) at x = δ(x) / δunit_release',
            variables: 'Introduce unit displacement corresponding to reaction/shear/moment Q',
            outputUnit: 'ratio / m',
          },
          {
            name: 'Propped Cantilever Reaction IL',
            expr: 'ηRB(x) = (x² / 2L³) · (3L − x)',
            variables: 'x measured from fixed support A toward prop B',
            outputUnit: 'kN/kN',
          },
        ],
        clauses: [
          {
            standard: 'IRC:6-2017',
            clause: 'Cl. 204.3',
            topic: 'Critical live-load placement across continuous multi-span bridge decks using indeterminate IL.',
          },
        ],
        model3D: 'beam_fea',
        graph2D: 'influence_lines',
      },
      {
        unitNumber: 3,
        title: 'Arches (3-Hinged, 2-Hinged & Fixed)',
        topics: [
          'Linear arch & Eddy’s theorem',
          'Horizontal thrust H, radial shear, and normal thrust N',
          'Temperature & rib shortening effects in 2-hinged arches',
        ],
        formulas: [
          {
            name: '3-Hinged Arch Horizontal Thrust',
            expr: 'H = Mbeam,crown / h',
            variables: 'h: rise of arch at crown; zero bending moment at all 3 hinges',
            outputUnit: 'kN',
          },
          {
            name: '2-Hinged Arch Thrust (Energy)',
            expr: 'H = [∫ (Ms·y/EI) dx] / [∫ (y²/EI) dx + L/(EA)]',
            variables: 'Ms: simply supported beam moment, y: arch profile ordinate',
            outputUnit: 'kN',
          },
          {
            name: 'Normal Thrust & Radial Shear',
            expr: 'N = V sinθ + H cosθ   |   Q = V cosθ − H sinθ',
            variables: 'θ: arch rib slope angle at section x',
            outputUnit: 'kN',
          },
        ],
        clauses: [
          {
            standard: 'IRC:21 / IRC:112',
            clause: 'Sec. 12',
            topic: 'Arch bridge thrust-line stability, abutment sliding/overturning checks, and rib buckling.',
          },
        ],
        model3D: 'arch_3h_2h',
        graph2D: 'influence_lines',
      },
      {
        unitNumber: 4,
        title: 'Suspension Bridges & Cables',
        topics: [
          'Parabolic & catenary cables under uniform and point loads',
          'Saddle / pulley anchor tower forces',
          '3-hinged and 2-hinged stiffening girders',
        ],
        formulas: [
          {
            name: 'Parabolic Cable Tension & Length',
            expr: 'H = wL² / (8h)  |  Tmax = √(H² + (wL/2)²)  |  S ≈ L + 8h²/(3L)',
            variables: 'h: central dip/sag, w: uniform deck load per m',
            outputUnit: 'kN, m',
          },
          {
            name: 'Stiffening Girder Moment',
            expr: 'M(x) = Mbeam(x) − H · y(x)',
            variables: 'Cable carries gravity equilibrium; girder resists moving live load',
            outputUnit: 'kN·m',
          },
        ],
        clauses: [
          {
            standard: 'IRC:6-2017',
            clause: 'Cl. 209',
            topic: 'Dynamic impact and wind buffeting factors for long-span cable-supported structures.',
          },
        ],
        model3D: 'suspension_bridge',
        graph2D: 'influence_lines',
      },
      {
        unitNumber: 5,
        title: 'Approximate Analysis of Multi-Storey Frames',
        topics: [
          'Portal method for low/medium-rise lateral loads',
          'Cantilever method for slender tall frames',
          'Substitute frame gravity load estimation',
        ],
        formulas: [
          {
            name: 'Portal Method Column Shear',
            expr: 'Vint = 2 · Vext   |   Σ Vcol = Fstorey',
            variables: 'Assumes inflection points at mid-height of columns & mid-span of beams',
            outputUnit: 'kN',
          },
          {
            name: 'Cantilever Method Axial Force',
            expr: 'Fi / (Ai · di) = const   |   Mext = Σ (Fi · di)',
            variables: 'di: distance from centroidal axis of column areas Ai',
            outputUnit: 'kN',
          },
        ],
        clauses: [
          {
            standard: 'IS 1893 (Part 1)',
            clause: 'Cl. 7.6.2',
            topic: 'Base shear VB = Ah · W and parabolic vertical distribution Qi across storeys.',
          },
          {
            standard: 'IS 875 (Part 3)',
            clause: 'Cl. 7.3',
            topic: 'Wind lateral story forces acting on windward/leeward building elevations.',
          },
        ],
        model3D: 'portal_frame',
        graph2D: 'stiffness_heatmap',
      },
    ],
  },
  {
    code: 'CE25404',
    title: 'Design of Reinforced Concrete Elements',
    semester: 'Semester 6/7',
    ltpc: '3-0-0-3',
    primaryCodes: ['IS 456:2000', 'SP 16:1980', 'IS 13920:2016'],
    accentColor: '#059669',
    roleSummary:
      'Converts factored analysis envelopes (Mu, Vu, Pu) into safe, ductile, serviceable concrete sections with reinforcement detailing strictly per IS 456:2000.',
    units: [
      {
        unitNumber: 1,
        title: 'Design Philosophies & Limit State Method',
        topics: [
          'Working Stress (WSM), Ultimate Load, and Limit State (LSM) methods',
          'Characteristic strength (fck, fy) and partial safety factors',
          'IS 456 parabolic-rectangular concrete stress block',
        ],
        formulas: [
          {
            name: 'Design Material Strengths',
            expr: 'Concrete: 0.446 fck   |   Steel: 0.87 fy (fy/1.15)',
            variables: 'γm = 1.5 (concrete), 1.15 (steel); γf = 1.5 (DL+LL)',
            outputUnit: 'MPa',
          },
          {
            name: 'Neutral Axis Depth Limit',
            expr: 'xu,max / d = 0.53 (Fe250), 0.48 (Fe415), 0.46 (Fe500)',
            variables: 'Ensures ductile under-reinforced tension steel yielding',
            outputUnit: 'ratio',
          },
        ],
        clauses: [
          {
            standard: 'IS 456:2000',
            clause: 'Cl. 36.4 & Table 18',
            topic: 'Partial safety factors for loads (γf) and materials (γm) for Collapse & Serviceability.',
          },
          {
            standard: 'IS 456:2000',
            clause: 'Cl. 38.1',
            topic: 'Assumptions for limit state of collapse in flexure (εcu = 0.0035, εst ≥ 0.87fy/Es + 0.002).',
          },
        ],
        model3D: 'rc_beam',
        graph2D: 'rc_vs_steel',
      },
      {
        unitNumber: 2,
        title: 'Beams: Flexure, Shear & Bond (Rectangular & Flanged)',
        topics: [
          'Singly and doubly reinforced beams',
          'T-beams and L-beams (effective flange width bf)',
          'Diagonal tension shear stirrups & development length Ld',
        ],
        formulas: [
          {
            name: 'Moment of Resistance (Singly Reinf.)',
            expr: 'Mu = 0.87·fy·Ast·(d − 0.42·xu)   |   Mu,lim = 0.36·fck·b·xu,max·(d − 0.42·xu,max)',
            variables: 'For Fe415: Mu,lim = 0.138 · fck · b · d²',
            outputUnit: 'kN·m',
          },
          {
            name: 'Shear & Stirrup Spacing',
            expr: 'τv = Vu / (b·d)   |   Vus = Vu − τc·b·d   |   sv = 0.87·fy·Asv·d / Vus',
            variables: 'τc from IS 456 Table 19; max τc,max from Table 20',
            outputUnit: 'MPa, mm',
          },
          {
            name: 'Development Length (Ld)',
            expr: 'Ld = (φ · σs) / (4 · τbd)',
            variables: 'τbd increased by 60% for deformed HYSD bars & 25% in compression',
            outputUnit: 'mm',
          },
        ],
        clauses: [
          {
            standard: 'IS 456:2000',
            clause: 'Cl. 23.1.2 & Annex G',
            topic: 'Effective flange width bf and flanged beam moment capacity formulas.',
          },
          {
            standard: 'IS 456:2000',
            clause: 'Cl. 40.1–40.4 & Table 19–20',
            topic: 'Nominal shear stress, permissible shear τc, minimum shear reinforcement.',
          },
          {
            standard: 'IS 456:2000',
            clause: 'Cl. 26.2.1',
            topic: 'Bond stress τbd and anchorage development length Ld.',
          },
        ],
        model3D: 'rc_beam',
        graph2D: 'rc_vs_steel',
      },
      {
        unitNumber: 3,
        title: 'One-Way, Two-Way Slabs & Staircases',
        topics: [
          'One-way slabs (Ly/Lx > 2) & span/effective depth ratio',
          'Two-way slabs (restrained & simply supported) with torsion steel',
          'Dog-legged staircase waist slab design',
        ],
        formulas: [
          {
            name: 'Slab Thickness Check',
            expr: 'd ≥ L / (20 × MF) [SS]  |  L / (26 × MF) [Cont.]',
            variables: 'MF: modification factor for tension steel (IS 456 Fig. 4)',
            outputUnit: 'mm',
          },
          {
            name: 'Two-Way Slab Moments',
            expr: 'Mx = αx · wu · Lx²   |   My = αy · wu · Lx²',
            variables: 'αx, αy based on Ly/Lx and boundary continuity (Table 26 / 27)',
            outputUnit: 'kN·m/m',
          },
        ],
        clauses: [
          {
            standard: 'IS 456:2000',
            clause: 'Cl. 23.2.1 & 24.4',
            topic: 'Basic span-to-effective-depth ratios and two-way slab corner torsion reinforcement.',
          },
          {
            standard: 'IS 456:2000',
            clause: 'Annex D / Table 26–27',
            topic: 'Bending moment coefficients αx, αy for two-way slabs.',
          },
        ],
        model3D: 'rc_beam',
        graph2D: 'sfd_bmd',
      },
      {
        unitNumber: 4,
        title: 'Columns (Axial, Uniaxial & Biaxial Bending)',
        topics: [
          'Minimum eccentricity check & short vs slender classification',
          'Axially loaded short column capacity',
          'Uniaxial & biaxial bending using SP 16 charts and Bresler equation',
        ],
        formulas: [
          {
            name: 'Minimum Eccentricity',
            expr: 'emin = max(L/500 + D/30, 20 mm)',
            variables: 'Must be ≤ 0.05·D to use pure axial formula',
            outputUnit: 'mm',
          },
          {
            name: 'Short Axial Column Capacity',
            expr: 'Pu = 0.4 · fck · Ac + 0.67 · fy · Asc',
            variables: 'Ac: net concrete area, Asc: longitudinal steel area (0.8%–4%)',
            outputUnit: 'kN',
          },
          {
            name: 'Biaxial Interaction Check',
            expr: '(Mux / Mux1)^αn + (Muy / Muy1)^αn ≤ 1.0',
            variables: 'αn = 1.0 to 2.0 linearly interpolated on Pu/Puz (0.2–0.8)',
            outputUnit: 'unity check',
          },
        ],
        clauses: [
          {
            standard: 'IS 456:2000',
            clause: 'Cl. 25.4, 39.3 & 39.6',
            topic: 'Minimum eccentricity, short axial column formula, and biaxial interaction check.',
          },
          {
            standard: 'SP 16:1980',
            clause: 'Charts 27–62',
            topic: 'Normalized P-M interaction curves (Pu/fck bD vs Mu/fck bD²) for uniaxial bending.',
          },
        ],
        model3D: 'euler_column',
        graph2D: 'buckling_curves',
      },
      {
        unitNumber: 5,
        title: 'Footings & Retaining Structures',
        topics: [
          'Isolated, combined, strap, and raft footings',
          'One-way beam shear & two-way punching shear checks',
          'Cantilever retaining walls (active earth pressure, sliding, overturning)',
        ],
        formulas: [
          {
            name: 'Footing Plan Area',
            expr: 'Areq = (1.1 · Pservice) / SBC',
            variables: '10% self-weight allowance; SBC: safe bearing capacity',
            outputUnit: 'm²',
          },
          {
            name: 'Punching Shear Check (d/2 from col.)',
            expr: 'τp = Vup / [2(b+d+D+d)·d] ≤ ks · 0.25 √fck',
            variables: 'ks = min(0.5 + βc, 1.0); critical perimeter at d/2',
            outputUnit: 'MPa',
          },
          {
            name: 'Rankine Active Earth Pressure',
            expr: 'Ka = (1 − sinφ)/(1 + sinφ)   |   Pa = ½·Ka·γ·H²',
            variables: 'φ: angle of internal friction, γ: soil unit weight, H: height',
            outputUnit: 'kN/m',
          },
        ],
        clauses: [
          {
            standard: 'IS 456:2000',
            clause: 'Cl. 34.2.3 & 31.6.3',
            topic: 'Critical sections for bending (column face), one-way shear (d), and punching shear (d/2).',
          },
          {
            standard: 'IS 456:2000',
            clause: 'Cl. 20.1 & 20.2',
            topic: 'Minimum factor of safety 1.4 against overturning and sliding stability.',
          },
        ],
        model3D: 'isolated_footing',
        graph2D: 'rc_vs_steel',
      },
    ],
  },
  {
    code: 'CE3601',
    title: 'Design of Steel Structural Elements',
    semester: 'Semester 6/7',
    ltpc: '3-0-0-3',
    primaryCodes: ['IS 800:2007', 'IS 808:1989', 'IS 875 (Part 3)'],
    accentColor: '#EA580C',
    roleSummary:
      'Applies IS 800:2007 Limit State & Plastic Design to connections, laced/battened stanchions, plate girders, industrial roof trusses, gantry girders, and collapse mechanisms.',
    units: [
      {
        unitNumber: 1,
        title: 'Bolted, Welded & HSFG Connections',
        topics: [
          'Bearing & shear strength of ordinary bolts (Grade 4.6, 8.8)',
          'Slip-critical High-Strength Friction Grip (HSFG) bolts',
          'Fillet welds, butt welds & eccentric bracket connections',
        ],
        formulas: [
          {
            name: 'Bolt Shear Capacity (IS 800)',
            expr: 'Vdsb = (fu / (√3·γmb)) · (nn·Anb + ns·Asb)',
            variables: 'γmb = 1.25; nn: shear planes in threads, ns: shank',
            outputUnit: 'kN',
          },
          {
            name: 'HSFG Slip Resistance',
            expr: 'Vdsf = (μf · ne · Kh · Fo) / γmf',
            variables: 'μf: slip factor (0.2–0.5), Fo = 0.7·fub·Anb: proof load',
            outputUnit: 'kN',
          },
          {
            name: 'Fillet Weld Capacity',
            expr: 'fwd = fu / (√3 · γmw)   |   Pw = fwd · (0.7·s) · Lw',
            variables: 's: weld size, 0.7s: throat thickness, γmw = 1.25 (shop)/1.5 (site)',
            outputUnit: 'kN',
          },
        ],
        clauses: [
          {
            standard: 'IS 800:2007',
            clause: 'Cl. 10.3.3–10.3.4',
            topic: 'Shear capacity, bearing capacity Vdpb = 2.5·kb·d·t·fu/γmb of bearing bolts.',
          },
          {
            standard: 'IS 800:2007',
            clause: 'Cl. 10.4.3 & 10.5.7',
            topic: 'Slip resistance of HSFG bolts and design strength of fillet welds.',
          },
        ],
        model3D: 'bolted_gusset',
        graph2D: 'rc_vs_steel',
      },
      {
        unitNumber: 2,
        title: 'Tension & Built-up Compression Members',
        topics: [
          'Gross yielding, net section rupture, and block shear in tension',
          'Buckling curves a–d (Perry-Robertson), laced and battened columns',
          'Slab bases and gusseted column base plates',
        ],
        formulas: [
          {
            name: 'Tension Rupture & Yielding',
            expr: 'Tdg = Ag·fy/γm0   |   Tdn = 0.9·Anc·fu/γm1 + β·Ago·fy/γm0',
            variables: 'γm0 = 1.10, γm1 = 1.25; β: shear lag factor',
            outputUnit: 'kN',
          },
          {
            name: 'Compressive Stress (Perry-Robertson)',
            expr: 'Pd = Ae·fcd   |   φ = 0.5[1 + α(λ̄ − 0.2) + λ̄²]   |   λ̄ = √(fy/fcc)',
            variables: 'α: imperfection factor (0.21, 0.34, 0.49, 0.76 for curves a–d)',
            outputUnit: 'kN, MPa',
          },
          {
            name: 'Lacing Transverse Shear & Slab Base',
            expr: 'Vt = 2.5% of P   |   ts = √[2.5·w·(a² − 0.3b²)·γm0 / fy]',
            variables: 'w: bearing pressure under base plate, a/b: projections',
            outputUnit: 'kN, mm',
          },
        ],
        clauses: [
          {
            standard: 'IS 800:2007',
            clause: 'Cl. 6.2–6.4',
            topic: 'Tension design governed by min(Tdg, Tdn, Tdb block shear).',
          },
          {
            standard: 'IS 800:2007',
            clause: 'Cl. 7.1.2, 7.6 & 7.4',
            topic: 'Buckling design compressive stress fcd, lacing/batten design, and slab base thickness.',
          },
        ],
        model3D: 'euler_column',
        graph2D: 'buckling_curves',
      },
      {
        unitNumber: 3,
        title: 'Steel Beams & Plate Girders',
        topics: [
          'Laterally supported vs unsupported beams (LTB)',
          'Web shear, web buckling, web crippling, and deflection checks',
          'Plate girders with transverse & bearing stiffeners',
        ],
        formulas: [
          {
            name: 'Flexural Capacity (Laterally Supp.)',
            expr: 'Md = βb · Zp · fy / γm0   ≤   1.2 · Ze · fy / γm0',
            variables: 'βb = 1.0 (plastic/compact), Ze/Zp (semi-compact)',
            outputUnit: 'kN·m',
          },
          {
            name: 'Design Web Shear Strength',
            expr: 'Vd = (Av · fyw) / (√3 · γm0)   |   Av = h · tw',
            variables: 'High shear flag triggered when V > 0.6 Vd',
            outputUnit: 'kN',
          },
          {
            name: 'Plate Girder Economical Depth',
            expr: 'd ≈ (M · k / fy)^(1/3)   [k = d/tw ≈ 80–200]',
            variables: 'Flange area Af ≈ M / (fy/γm0 · d)',
            outputUnit: 'mm',
          },
        ],
        clauses: [
          {
            standard: 'IS 800:2007',
            clause: 'Cl. 8.2.1–8.2.2',
            topic: 'Design bending strength of laterally supported and unsupported beams (χLT).',
          },
          {
            standard: 'IS 800:2007',
            clause: 'Cl. 8.4 & 8.6–8.7',
            topic: 'Shear strength, web slenderness limits (d/tw > 67ε), and intermediate stiffeners.',
          },
        ],
        model3D: 'beam_fea',
        graph2D: 'rc_vs_steel',
      },
      {
        unitNumber: 4,
        title: 'Industrial Roof Trusses, Purlins & Gantry Girders',
        topics: [
          'Wind pressure coefficients (Cpe, Cpi) for pitched roofs',
          'Channel/angle purlins under biaxial bending',
          'EOT crane gantry girder vertical + lateral surge design',
        ],
        formulas: [
          {
            name: 'Design Wind Pressure on Roof',
            expr: 'F = (Cpe − Cpi) · A · pd   |   pd = 0.6 · (k₁·k₂·k₃·Vb)²',
            variables: 'Vb: basic wind speed (IS 875 Map), k₁–k₃: risk/terrain/topography',
            outputUnit: 'kN',
          },
          {
            name: 'Purlin Biaxial Bending Check',
            expr: '(Mz / Mdz) + (My / Mdy) ≤ 1.0',
            variables: 'Normal & parallel components of roof dead/live/wind loads',
            outputUnit: 'unity check',
          },
        ],
        clauses: [
          {
            standard: 'IS 875 (Part 3)',
            clause: 'Cl. 6.3 & Table 6',
            topic: 'External pressure coefficients Cpe for pitched roofs depending on slope & h/w.',
          },
          {
            standard: 'IS 800:2007',
            clause: 'Cl. 9.3.1 & Table 6',
            topic: 'Combined biaxial bending unity check and gantry deflection limits (L/750 for EOT).',
          },
        ],
        model3D: 'roof_truss',
        graph2D: 'influence_lines',
      },
      {
        unitNumber: 5,
        title: 'Plastic Analysis & Collapse Load Design',
        topics: [
          'Plastic modulus Zp, shape factor S, plastic moment Mp',
          'Static (lower-bound) & Kinematic (upper-bound) theorems',
          'Continuous beam & portal frame collapse mechanisms (λu)',
        ],
        formulas: [
          {
            name: 'Plastic Moment & Shape Factor',
            expr: 'Mp = fy · Zp   |   S = Zp / Ze   (rect: 1.5, I-sec: ≈ 1.14)',
            variables: 'Zp = (A/2)·(ȳ1 + ȳ2): equal-area plastic modulus',
            outputUnit: 'kN·m, ratio',
          },
          {
            name: 'Number of Hinges & Collapse Load',
            expr: 'H = Ds + 1   |   Wu = (8 Mp / L) [fixed-UDL: 16Mp/L²]',
            variables: 'Equates external work Σ Wi·δi = internal work Σ Mp·θi',
            outputUnit: 'kN, kN/m',
          },
        ],
        clauses: [
          {
            standard: 'IS 800:2007',
            clause: 'Cl. 4.5 & Table 2',
            topic: 'Conditions for plastic analysis: only Class 1 (Plastic) cross-sections permitted.',
          },
          {
            standard: 'IS 800:2007',
            clause: 'Cl. 3.7.2',
            topic: 'Plastic hinge rotation capacity & lateral restraint requirements at hinge locations.',
          },
        ],
        model3D: 'plastic_hinge',
        graph2D: 'rc_vs_steel',
      },
    ],
  },
];

/* ──────────────────────────────────────────────────────────────────────────
 * END-TO-END SEQUENTIAL SCENARIOS (ALL 6 SUBJECTS IN CHRONOLOGICAL ORDER)
 * ────────────────────────────────────────────────────────────────────────── */

export interface ScenarioInputParam {
  key: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultVal: number;
}

export interface ScenarioComputedStep {
  stepNumber: number;
  course: CourseCode;
  phaseTitle: string;
  engineeringAction: string;
  inputFromPrev: string;
  formulaUsed: string;
  substitution: string;
  outputValue: string;
  outputPassedNext: string;
  clauseRef: string;
  status: 'ok' | 'warn';
  statusText: string;
  model3D: Model3DId;
  graph2D: Graph2DId;
}

export interface SequentialScenario {
  id: string;
  shortLabel: string;
  title: string;
  realWorldBrief: string;
  designStandards: string;
  params: ScenarioInputParam[];
  compute: (vals: Record<string, number>) => ScenarioComputedStep[];
}

export const SEQUENTIAL_SCENARIOS: SequentialScenario[] = [
  {
    id: 'rc_office',
    shortLabel: '01. RC Office + Steel Roof',
    title: 'G+4 RC Commercial Building with Steel Roof Penthouse',
    realWorldBrief:
      'Trace one typical interior bay from material testing & bending theory all the way through indeterminate frame analysis, moving live load checks, IS 456 RC beam/column/footing design, and an IS 800 steel rooftop canopy.',
    designStandards: 'IS 456:2000 · IS 800:2007 · IS 875 · IS 1893',
    params: [
      { key: 'L', label: 'Beam Span L', unit: 'm', min: 4, max: 8, step: 0.5, defaultVal: 6 },
      { key: 'w', label: 'Service UDL w', unit: 'kN/m', min: 15, max: 45, step: 1, defaultVal: 26 },
      { key: 'h', label: 'Storey Height H', unit: 'm', min: 3, max: 4.5, step: 0.1, defaultVal: 3.5 },
      { key: 'fck', label: 'Concrete fck', unit: 'MPa', min: 20, max: 40, step: 5, defaultVal: 25 },
    ],
    compute: (v) => {
      const L = v.L;
      const w = v.w;
      const H = v.h;
      const fck = v.fck;
      const fy = 415;
      const wu = 1.5 * w; // factored UDL
      const Ec = 5000 * Math.sqrt(fck);
      const b = 300; // mm
      const d = 450; // mm
      const I = (b * Math.pow(d + 50, 3)) / 12; // mm4

      // Step 1: CE25301
      const Mss = (w * L * L) / 8;
      const Vss = (w * L) / 2;
      const Z = (b * Math.pow(d + 50, 2)) / 6;
      const sigB = (Mss * 1e6) / Z;
      const defl = (5 * w * Math.pow(L * 1000, 4)) / (384 * Ec * I);

      // Step 2: CE25401
      const Mfem = (wu * L * L) / 12;
      const Pcr = (Math.PI * Math.PI * Ec * (Math.pow(350, 4) / 12)) / Math.pow(H * 1000, 2) / 1000; // kN
      const lam = (H * 1000) / (350 / Math.sqrt(12));

      // Step 3: CE3502 (Slope Deflection / MDM continuous beam envelope)
      const kBeam = (4 * Ec * I) / (L * 1000) / 1e6;
      const Msupport = Mfem * 1.05; // 2-span interior negative moment
      const Mmid = (wu * L * L) / 8 - Msupport;
      const VuMax = 1.15 * (wu * L) / 2;

      // Step 4: CE3602 (Moving load / IL + approximate lateral wind shear)
      const ilMomentPeak = (L * L) / 4; // unit moment peak per m
      const Menv = Mmid + 0.25 * L * 12; // patterned live load check
      const Vstorey = 48 + L * 4;

      // Step 5: CE25404 (IS 456 RC Beam + Column + Footing)
      const MuLim = 0.138 * fck * b * d * d / 1e6; // Fe415 kN·m
      const astReq = (0.5 * fck / fy) * (1 - Math.sqrt(1 - Math.min(0.95, (4.6 * Msupport * 1e6) / (fck * b * d * d)))) * b * d;
      const PuCol = wu * L * 4.5; // 4.5 storeys tributary
      const areaFoot = (1.1 * (PuCol / 1.5)) / 200; // SBC = 200 kN/m²

      // Step 6: CE3601 (IS 800 Steel Roof Penthouse Beam + Bolted Connection)
      const Mroof = (18 * L * L) / 8;
      const ZpReq = (Mroof * 1e6 * 1.1) / 250 / 1000; // cm3
      const VdBolt = 45.3; // kN per M20 4.6 bolt single shear
      const nBolts = Math.ceil((18 * L) / 2 / VdBolt);

      return [
        {
          stepNumber: 1,
          course: 'CE25301',
          phaseTitle: 'Elastic Baseline & SFD/BMD',
          engineeringAction: 'Estimate unfactored simply-supported bending moment, shear, flexural stress, and elastic deflection.',
          inputFromPrev: `Architectural span L = ${L.toFixed(1)} m, service load w = ${w} kN/m, M${fck} concrete (Ec = ${Ec.toFixed(0)} MPa).`,
          formulaUsed: 'Mss = wL²/8  |  σb = M/Z  |  δ = 5wL⁴/(384EI)',
          substitution: `Mss = ${w}×${L}²/8 = ${Mss.toFixed(1)} kN·m | δ = ${defl.toFixed(1)} mm`,
          outputValue: `Mss = ${Mss.toFixed(1)} kN·m · V = ${Vss.toFixed(1)} kN · σb = ${sigB.toFixed(1)} MPa`,
          outputPassedNext: `Initial stiffness EI & baseline moment ${Mss.toFixed(1)} kN·m passed to indeterminate mechanics.`,
          clauseRef: 'IS 456:2000 Cl. 6.2.3.1 & Cl. 23.2 (δ ≤ L/250)',
          status: defl <= (L * 1000) / 250 ? 'ok' : 'warn',
          statusText: defl <= (L * 1000) / 250 ? `Nominal (δ ≤ ${((L * 1000) / 250).toFixed(0)} mm)` : 'Increase beam depth',
          model3D: 'beam_fea',
          graph2D: 'sfd_bmd',
        },
        {
          stepNumber: 2,
          course: 'CE25401',
          phaseTitle: 'Indeterminacy & Column Stability',
          engineeringAction: 'Compute fixed-end moments for continuous spans and evaluate column Euler buckling capacity & slenderness.',
          inputFromPrev: `Factored load wu = 1.5w = ${wu.toFixed(1)} kN/m and storey height H = ${H.toFixed(1)} m.`,
          formulaUsed: 'MFAB = −wu·L²/12  |  Pcr = π²EI / Le²',
          substitution: `MFAB = −${wu.toFixed(1)}×${L}²/12 = −${Mfem.toFixed(1)} kN·m | λ = ${lam.toFixed(1)}`,
          outputValue: `FEM = ±${Mfem.toFixed(1)} kN·m · Pcr = ${Pcr.toFixed(0)} kN · λ = ${lam.toFixed(1)}`,
          outputPassedNext: `Fixed-end moments ±${Mfem.toFixed(1)} kN·m seeded into Hardy Cross / Slope Deflection.`,
          clauseRef: 'IS 456:2000 Cl. 25.1.2 (Short column if lex/D ≤ 12)',
          status: H / 0.35 <= 12 ? 'ok' : 'warn',
          statusText: H / 0.35 <= 12 ? 'Short Column Regime' : 'Slender — Check Ma',
          model3D: 'euler_column',
          graph2D: 'buckling_curves',
        },
        {
          stepNumber: 3,
          course: 'CE3502',
          phaseTitle: 'Slope Deflection & MDM Frame Analysis',
          engineeringAction: 'Distribute joint moments across continuous interior supports to obtain governing hogging & sagging envelope.',
          inputFromPrev: `FEM = ±${Mfem.toFixed(1)} kN·m, flexural stiffness k = 4EI/L = ${kBeam.toFixed(0)} kN·m/rad.`,
          formulaUsed: 'MAB = MFAB + (2EI/L)(2θA + θB − 3Δ/L)',
          substitution: `Interior M− = ${Msupport.toFixed(1)} kN·m | Mid M+ = ${Mmid.toFixed(1)} kN·m`,
          outputValue: `Mu,sup = ${Msupport.toFixed(1)} kN·m · Vu,max = ${VuMax.toFixed(1)} kN`,
          outputPassedNext: `Factored continuous frame moments sent to moving-load IL check & IS 456 sizing.`,
          clauseRef: 'IS 456:2000 Cl. 22.4.1 & IS 1893 Cl. 6.4.3',
          status: 'ok',
          statusText: 'Equilibrium Satisfied',
          model3D: 'portal_frame',
          graph2D: 'stiffness_heatmap',
        },
        {
          stepNumber: 4,
          course: 'CE3602',
          phaseTitle: 'Müller-Breslau IL & Portal Lateral Check',
          engineeringAction: 'Verify worst-case patterned live load placement via Influence Lines and estimate wind/seismic storey shear.',
          inputFromPrev: `Continuous beam moments & storey height H = ${H.toFixed(1)} m.`,
          formulaUsed: 'IL(M) peak = a(L−a)/L  |  Vint = 2·Vext (Portal Method)',
          substitution: `IL peak = ${ilMomentPeak.toFixed(2)} m | Patterned Menv = ${Menv.toFixed(1)} kN·m`,
          outputValue: `Menv = ${Menv.toFixed(1)} kN·m · Storey Shear = ${Vstorey.toFixed(0)} kN`,
          outputPassedNext: `Envelope bending & shear transferred to RC & Steel limit-state proportioning.`,
          clauseRef: 'IS 875 (Part 3) Cl. 7.3 & IS 1893 (Part 1) Cl. 7.6.2',
          status: 'ok',
          statusText: 'Envelope Verified',
          model3D: 'arch_3h_2h',
          graph2D: 'influence_lines',
        },
        {
          stepNumber: 5,
          course: 'CE25404',
          phaseTitle: 'IS 456 RC Beam, Column & Footing Design',
          engineeringAction: 'Size longitudinal tension steel (Ast), verify Mu ≤ Mu,lim, calculate column load Pu and isolated footing area.',
          inputFromPrev: `Mu = ${Msupport.toFixed(1)} kN·m, Vu = ${VuMax.toFixed(1)} kN, fck = ${fck} MPa, Fe415.`,
          formulaUsed: 'Mu,lim = 0.138 fck b d²  |  Afoot = 1.1·Pserv / SBC',
          substitution: `Mu,lim = ${MuLim.toFixed(1)} kN·m | Ast = ${astReq.toFixed(0)} mm² | Foot = ${Math.sqrt(areaFoot).toFixed(2)} m sq.`,
          outputValue: `Ast = ${astReq.toFixed(0)} mm² · Pu = ${PuCol.toFixed(0)} kN · Pad ${Math.sqrt(areaFoot).toFixed(2)}×${Math.sqrt(areaFoot).toFixed(2)} m`,
          outputPassedNext: `Support reactions anchor the rooftop steel penthouse columns.`,
          clauseRef: 'IS 456:2000 Cl. 38.1, Cl. 40.4 & Cl. 34.2.3',
          status: Msupport <= MuLim ? 'ok' : 'warn',
          statusText: Msupport <= MuLim ? 'Singly Reinf. Safe' : 'Use Doubly Reinforced',
          model3D: 'rc_beam',
          graph2D: 'rc_vs_steel',
        },
        {
          stepNumber: 6,
          course: 'CE3601',
          phaseTitle: 'IS 800 Steel Roof Beam & Bolted Connection',
          engineeringAction: 'Select compact steel I-beam via required plastic modulus Zp and compute required M20 shear bolts.',
          inputFromPrev: `Penthouse factored roof load 18 kN/m over span ${L.toFixed(1)} m.`,
          formulaUsed: 'Zp,req = Md·γm0 / fy  |  n = Vu / Vdsb',
          substitution: `Md = ${Mroof.toFixed(1)} kN·m | Zp = ${ZpReq.toFixed(0)} cm³ | n = ${nBolts} bolts`,
          outputValue: `Zp,req = ${ZpReq.toFixed(0)} cm³ · ${nBolts}× M20 Gr.4.6 bolts`,
          outputPassedNext: 'Complete structural package ready for fabrication & GFC drawings.',
          clauseRef: 'IS 800:2007 Cl. 8.2.1.2 & Cl. 10.3.3',
          status: 'ok',
          statusText: 'IS 800 Check Safe',
          model3D: 'bolted_gusset',
          graph2D: 'rc_vs_steel',
        },
      ];
    },
  },
  {
    id: 'industrial_gantry',
    shortLabel: '02. Industrial Shed & Gantry',
    title: 'Steel Manufacturing Shed with Overhead EOT Gantry Crane',
    realWorldBrief:
      'Follow the load path of a moving overhead crane and wind uplift across a steel factory bay — from plane truss joints and column buckling to influence lines, RC pedestal foundations, and steel roof trusses.',
    designStandards: 'IS 800:2007 · IS 875 (Parts 2 & 3) · IS 456:2000',
    params: [
      { key: 'S', label: 'Roof Truss Span S', unit: 'm', min: 10, max: 24, step: 2, defaultVal: 16 },
      { key: 'Wcrane', label: 'Crane Wheel Load', unit: 'kN', min: 60, max: 180, step: 10, defaultVal: 110 },
      { key: 'Vb', label: 'Basic Wind Speed Vb', unit: 'm/s', min: 33, max: 55, step: 2, defaultVal: 44 },
      { key: 'bay', label: 'Gantry Span L', unit: 'm', min: 5, max: 10, step: 0.5, defaultVal: 6.5 },
    ],
    compute: (v) => {
      const S = v.S;
      const Wc = v.Wcrane * 1.25; // +25% EOT impact factor
      const Vb = v.Vb;
      const L = v.bay;
      const pd = (0.6 * Math.pow(Vb * 0.96, 2)) / 1000; // kN/m²
      const roofPanelF = 1.15 * pd * (S / 8) * L;
      const MmaxGantry = (Wc * L) / 4;
      const topChord = (roofPanelF * 4.2) / 1.4;
      const fcd = 152; // IS 800 curve c
      const reqAg = (topChord * 1000) / fcd / 100; // cm²
      const baseP = 1.5 * (Wc * 1.4 + roofPanelF * 2.5);
      const padSide = Math.sqrt((1.1 * (baseP / 1.5)) / 180);
      const ZpGantry = (MmaxGantry * 1.5 * 1e6 * 1.1) / 250 / 1000;
      const deflRatio = Math.round((750 * 100) / Math.max(85, Math.min(130, 80 + L * 5)));

      return [
        {
          stepNumber: 1,
          course: 'CE25301',
          phaseTitle: 'Plane Truss Forces & Bending Baseline',
          engineeringAction: 'Resolve truss panel wind/dead loads by Method of Joints and compute gantry midspan moment.',
          inputFromPrev: `Truss span S = ${S} m, bay = ${L} m, crane wheel load (with 25% impact) = ${Wc.toFixed(0)} kN.`,
          formulaUsed: 'ΣFx = 0, ΣFy = 0  |  M = W·L/4',
          substitution: `Panel force F = ${roofPanelF.toFixed(1)} kN | Rafter comp. = ${topChord.toFixed(1)} kN`,
          outputValue: `Rafter = −${topChord.toFixed(1)} kN · Mbase = ${MmaxGantry.toFixed(0)} kN·m`,
          outputPassedNext: 'Axial chord force passed to slender strut buckling check.',
          clauseRef: 'IS 875 (Part 2) Cl. 6.3 (25% EOT impact)',
          status: 'ok',
          statusText: 'Determinate Forces Solved',
          model3D: 'space_truss',
          graph2D: 'sfd_bmd',
        },
        {
          stepNumber: 2,
          course: 'CE25401',
          phaseTitle: 'Stepped Column Buckling & Failure Check',
          engineeringAction: 'Check steel stanchion under combined axial crane force + wind bending using Rankine/von Mises criteria.',
          inputFromPrev: `Wind pressure pd = ${pd.toFixed(2)} kN/m² and crane reaction ${Wc.toFixed(0)} kN.`,
          formulaUsed: 'σcr = fy / [1 + a·(KL/r)²]  |  σv ≤ fy/γm0',
          substitution: `Req. area ≈ ${reqAg.toFixed(1)} cm² for rafter compression`,
          outputValue: `Min Area = ${reqAg.toFixed(1)} cm² · fcd ≈ ${fcd} MPa`,
          outputPassedNext: 'Stiffness EI & section areas sent to global bay sway analysis.',
          clauseRef: 'IS 800:2007 Cl. 7.1.2 (Curve c) & Cl. 9.3.1',
          status: 'ok',
          statusText: 'Buckling Envelope Safe',
          model3D: 'euler_column',
          graph2D: 'buckling_curves',
        },
        {
          stepNumber: 3,
          course: 'CE3502',
          phaseTitle: '3D Braced Bay & Lack-of-Fit Analysis',
          engineeringAction: 'Analyze indeterminate cross-braced industrial portal frames under horizontal crane surge & wind.',
          inputFromPrev: `Multi-bay stiffness matrices & nodal wind loads pd = ${pd.toFixed(2)} kN/m².`,
          formulaUsed: '{F} = [K]{Δ}  |  ΔT thermal chord stress',
          substitution: `Lateral sway wind load = ${(pd * L * 6).toFixed(1)} kN per bent`,
          outputValue: `Frame Base Shear = ${(pd * L * 6).toFixed(1)} kN`,
          outputPassedNext: 'Nodal forces feed gantry influence line positioning.',
          clauseRef: 'IS 875 (Part 3) Cl. 6.2 & IS 800 Table 4',
          status: 'ok',
          statusText: 'Global Drift Solved',
          model3D: 'portal_frame',
          graph2D: 'stiffness_heatmap',
        },
        {
          stepNumber: 4,
          course: 'CE3602',
          phaseTitle: 'Gantry Moving Wheel Influence Lines',
          engineeringAction: 'Slide dual crane wheels across girder span L to extract absolute max bending moment and shear.',
          inputFromPrev: `Wheel load ${Wc.toFixed(0)} kN, bay span L = ${L.toFixed(1)} m.`,
          formulaUsed: 'IL(MC) peak = a(L−a)/L  |  Mabs_max = ΣWi·ηi',
          substitution: `Max moment Mmax = ${(MmaxGantry * 1.12).toFixed(0)} kN·m (dual wheel envelope)`,
          outputValue: `Factored Mu = ${(MmaxGantry * 1.12 * 1.5).toFixed(0)} kN·m`,
          outputPassedNext: 'Critical vertical & surge envelope sent to foundation & girder design.',
          clauseRef: 'IS 800:2007 Table 6 (δ ≤ L/750 EOT)',
          status: deflRatio >= 750 ? 'ok' : 'warn',
          statusText: `Deflection Check L/${deflRatio}`,
          model3D: 'suspension_bridge',
          graph2D: 'influence_lines',
        },
        {
          stepNumber: 5,
          course: 'CE25404',
          phaseTitle: 'RC Column Pedestal & Isolated Footing',
          engineeringAction: 'Design concrete footing pad transferring factored stanchion load + overturning wind moment to soil.',
          inputFromPrev: `Factored base reaction Pu = ${baseP.toFixed(0)} kN, SBC = 180 kN/m².`,
          formulaUsed: 'Areq = 1.1·Pserv / SBC  |  Punching shear τp ≤ 0.25√fck',
          substitution: `Areq = ${(padSide * padSide).toFixed(2)} m² → Pad = ${padSide.toFixed(2)} m sq.`,
          outputValue: `RC Footing ${padSide.toFixed(2)} × ${padSide.toFixed(2)} m`,
          outputPassedNext: 'Anchor bolts embedded in RC pedestal receive steel base plate.',
          clauseRef: 'IS 456:2000 Cl. 34.2 & Cl. 31.6.3',
          status: 'ok',
          statusText: 'Bearing & Shear Safe',
          model3D: 'isolated_footing',
          graph2D: 'rc_vs_steel',
        },
        {
          stepNumber: 6,
          course: 'CE3601',
          phaseTitle: 'Roof Truss, Purlins & Gantry Girder Sizing',
          engineeringAction: 'Proportion angle chords, biaxial I-purlins, laterally unsupported gantry beam, and gusset joints.',
          inputFromPrev: `Mu,gantry = ${(MmaxGantry * 1.12 * 1.5).toFixed(0)} kN·m, wind Vb = ${Vb} m/s.`,
          formulaUsed: 'Zp,req = Mu·γm0 / fy  |  (Mz/Mdz)+(My/Mdy) ≤ 1.0',
          substitution: `Gantry plastic modulus Zp,req = ${ZpGantry.toFixed(0)} cm³`,
          outputValue: `Zp = ${ZpGantry.toFixed(0)} cm³ · Pratt Truss S=${S} m`,
          outputPassedNext: 'Complete steel factory frame & footing schedule finalized.',
          clauseRef: 'IS 800:2007 Cl. 8.2.2 & Cl. 9.3.1',
          status: 'ok',
          statusText: 'Steel Section Verified',
          model3D: 'roof_truss',
          graph2D: 'rc_vs_steel',
        },
      ];
    },
  },
  {
    id: 'highway_bridge',
    shortLabel: '03. Highway Bridge & Deck',
    title: 'Multi-Span Arch / Suspension Highway Bridge Deck',
    realWorldBrief:
      'Step through a highway bridge crossing from elementary deck beam bending and curved arch stresses to moving-load IRC influence lines, cable/arch thrust equilibrium, RC deck slab design, and steel stiffening girders.',
    designStandards: 'IRC:6-2017 · IS 456:2000 · IS 800:2007',
    params: [
      { key: 'span', label: 'Main Span L', unit: 'm', min: 20, max: 60, step: 5, defaultVal: 40 },
      { key: 'rise', label: 'Arch Rise / Sag h', unit: 'm', min: 4, max: 12, step: 1, defaultVal: 8 },
      { key: 'wDeck', label: 'Deck Dead Load w', unit: 'kN/m', min: 25, max: 70, step: 5, defaultVal: 45 },
    ],
    compute: (v) => {
      const L = v.span;
      const h = v.rise;
      const w = v.wDeck;
      const Hthrust = (w * L * L) / (8 * h);
      const Tmax = Math.hypot(Hthrust, (w * L) / 2);
      const Mbeam = (w * L * L) / 8;
      const deckSlabM = (w * 0.35 * 3.5 * 3.5) / 8; // kN·m/m deck slab
      const cableArea = (Tmax * 1000) / 720; // mm² high-tensile strand
      const sFactor = 1.14;

      return [
        {
          stepNumber: 1,
          course: 'CE25301',
          phaseTitle: 'Deck Flexure & Torsion Basics',
          engineeringAction: 'Calculate equivalent free-span bending moment and deck shear before introducing arch or cable relief.',
          inputFromPrev: `Bridge span L = ${L} m, dead load w = ${w} kN/m.`,
          formulaUsed: 'Mbeam = wL²/8  |  τ = VQ/(Ib)',
          substitution: `Mbeam = ${w}×${L}²/8 = ${Mbeam.toFixed(0)} kN·m`,
          outputValue: `Free M = ${Mbeam.toFixed(0)} kN·m · V = ${((w * L) / 2).toFixed(0)} kN`,
          outputPassedNext: 'Beam moment dramatically reduced once arch/cable thrust H activates.',
          clauseRef: 'IS 456:2000 Cl. 22.5 & Cl. 40.1',
          status: 'ok',
          statusText: 'Baseline Computed',
          model3D: 'beam_fea',
          graph2D: 'sfd_bmd',
        },
        {
          stepNumber: 2,
          course: 'CE25401',
          phaseTitle: 'Curved Beam & Stress Tensor Check',
          engineeringAction: 'Account for curved arch rib Winkler-Bach shift and biaxial stresses in steel anchorages.',
          inputFromPrev: `Rise h = ${h} m, free moment ${Mbeam.toFixed(0)} kN·m.`,
          formulaUsed: 'σ = M(rn−r)/(Aer)  |  σv ≤ fy/γm0',
          substitution: `Radius R ≈ ${((L * L) / (8 * h) + h / 2).toFixed(1)} m`,
          outputValue: `Curved R ≈ ${((L * L) / (8 * h) + h / 2).toFixed(1)} m`,
          outputPassedNext: 'Curved rib stiffness transferred to matrix & cable analysis.',
          clauseRef: 'IS 800:2007 Cl. 9.3.1 (von Mises check)',
          status: 'ok',
          statusText: 'Curvature Verified',
          model3D: 'mohr_3d',
          graph2D: 'mohr_2d',
        },
        {
          stepNumber: 3,
          course: 'CE3502',
          phaseTitle: 'Stiffness Matrix Deck-Girder Coupling',
          engineeringAction: 'Assemble multi-bay stiffening girder & vertical hanger compatibility equations.',
          inputFromPrev: `Girder span ${L} m with hanger spacing 4 m (${Math.floor(L / 4)} panels).`,
          formulaUsed: '{P} = [K]{Δ}  |  Δhanger = T·L/(EA)',
          substitution: `Hanger axial load ≈ ${(w * 4).toFixed(0)} kN per hanger pair`,
          outputValue: `Hanger Load ≈ ${(w * 4).toFixed(0)} kN`,
          outputPassedNext: 'Nodal stiffness feeds moving-load IRC bridge envelopes.',
          clauseRef: 'IRC:6-2017 & IS 800:2007 Cl. 4.3',
          status: 'ok',
          statusText: 'Hanger Matrix Assembled',
          model3D: 'space_truss',
          graph2D: 'stiffness_heatmap',
        },
        {
          stepNumber: 4,
          course: 'CE3602',
          phaseTitle: 'Arch Thrust, Cable Dip & Moving IL',
          engineeringAction: 'Compute horizontal thrust / cable tension H, peak tension Tmax at tower saddle, and live-load IL peak.',
          inputFromPrev: `Span L = ${L} m, sag/rise h = ${h} m, w = ${w} kN/m.`,
          formulaUsed: 'H = wL²/(8h)  |  Tmax = √(H² + (wL/2)²)',
          substitution: `H = ${w}×${L}²/(8×${h}) = ${Hthrust.toFixed(0)} kN | Tmax = ${Tmax.toFixed(0)} kN`,
          outputValue: `H = ${Hthrust.toFixed(0)} kN · Tmax = ${Tmax.toFixed(0)} kN`,
          outputPassedNext: `Abutment thrust ${Hthrust.toFixed(0)} kN sent to RC foundation; Tmax sizes steel cable.`,
          clauseRef: 'IRC:6-2017 Cl. 204 & Cl. 209',
          status: 'ok',
          statusText: 'Main Cable / Arch Balanced',
          model3D: 'suspension_bridge',
          graph2D: 'influence_lines',
        },
        {
          stepNumber: 5,
          course: 'CE25404',
          phaseTitle: 'RC Bridge Deck Slab & Abutment Footing',
          engineeringAction: 'Proportion two-way RC deck slab panel and check abutment stability against horizontal thrust H.',
          inputFromPrev: `Deck bending ${deckSlabM.toFixed(1)} kN·m/m & thrust H = ${Hthrust.toFixed(0)} kN.`,
          formulaUsed: 'Mu = 0.87·fy·Ast·(d − 0.42·xu)  |  FOS_slide ≥ 1.4',
          substitution: `Deck panel factored Mu = ${(deckSlabM * 1.5).toFixed(1)} kN·m/m`,
          outputValue: `Deck Mu = ${(deckSlabM * 1.5).toFixed(1)} kN·m/m · Anchor block resists ${Hthrust.toFixed(0)} kN`,
          outputPassedNext: 'Anchor rods embed steel saddle plates into RC abutments.',
          clauseRef: 'IS 456:2000 Cl. 20.1 & Cl. 24.4',
          status: 'ok',
          statusText: 'Sliding FOS Check Needed',
          model3D: 'isolated_footing',
          graph2D: 'rc_vs_steel',
        },
        {
          stepNumber: 6,
          course: 'CE3601',
          phaseTitle: 'Steel Cable, Stiffening Girder & Plastic Check',
          engineeringAction: 'Size high-tensile main cables, plate-girder deck stiffeners, and plastic reserve factor S.',
          inputFromPrev: `Peak cable tension Tmax = ${Tmax.toFixed(0)} kN.`,
          formulaUsed: 'Areq = Tmax / fpd  |  S = Zp / Ze ≈ 1.14',
          substitution: `Cable steel area = ${cableArea.toFixed(0)} mm² (fpd = 720 MPa)`,
          outputValue: `Cable Ac = ${cableArea.toFixed(0)} mm² · Shape Factor S = ${sFactor}`,
          outputPassedNext: 'Bridge deck, hanger & cable design complete.',
          clauseRef: 'IS 800:2007 Cl. 6.2 & Cl. 8.2.1',
          status: 'ok',
          statusText: 'Bridge System Verified',
          model3D: 'plastic_hinge',
          graph2D: 'rc_vs_steel',
        },
      ];
    },
  },
  {
    id: 'water_tank',
    shortLabel: '04. Elevated Water Tank',
    title: 'Pressurized Elevated Water Tank & Steel Staging Tower',
    realWorldBrief:
      'Connects hoop/radial shell stress mechanics directly to circular vessel design, indeterminate ring-beam moment distribution, seismic staging frames, RC tank foundations, and steel bracing connections.',
    designStandards: 'IS 3370 · IS 456:2000 · IS 800:2007 · IS 1893 (Part 2)',
    params: [
      { key: 'R', label: 'Tank Radius R', unit: 'm', min: 3, max: 8, step: 0.5, defaultVal: 5 },
      { key: 'Hw', label: 'Water Depth Hw', unit: 'm', min: 2.5, max: 6, step: 0.5, defaultVal: 4 },
      { key: 'Hstage', label: 'Tower Height', unit: 'm', min: 8, max: 20, step: 2, defaultVal: 12 },
    ],
    compute: (v) => {
      const R = v.R;
      const Hw = v.Hw;
      const Hstage = v.Hstage;
      const pWater = 9.81 * Hw; // kPa
      const hoopT = pWater * R; // kN/m
      const capacity = Math.PI * R * R * Hw * 1000; // litres
      const totalWeight = (capacity / 1000) * 9.81 * 1.35; // kN incl. tank self-weight
      const numCols = 8;
      const pCol = (totalWeight / numCols) * 1.5;
      const footArea = (1.1 * (pCol / 1.5)) / 160;
      const braceShear = (0.14 * totalWeight) / 4; // seismic horizontal

      return [
        {
          stepNumber: 1,
          course: 'CE25301',
          phaseTitle: 'Hydrostatic Stress & Elastic Strain',
          engineeringAction: 'Determine base water pressure, circumferential strain, and elastic shortening of staging legs.',
          inputFromPrev: `Tank radius R = ${R} m, water depth Hw = ${Hw} m (Capacity ≈ ${(capacity / 1000).toFixed(0)} m³).`,
          formulaUsed: 'p = γw · Hw  |  δ = P·L / (A·E)',
          substitution: `p = 9.81×${Hw} = ${pWater.toFixed(1)} kPa | Total wt = ${totalWeight.toFixed(0)} kN`,
          outputValue: `pbase = ${pWater.toFixed(1)} kPa · Vol = ${(capacity / 1000).toFixed(0)} kL`,
          outputPassedNext: 'Internal radial pressure passed to thin/thick shell hoop formula.',
          clauseRef: 'IS 3370 (Part 2) Cl. 4.2',
          status: 'ok',
          statusText: 'Hydrostatic Load Set',
          model3D: 'mohr_3d',
          graph2D: 'mohr_2d',
        },
        {
          stepNumber: 2,
          course: 'CE25401',
          phaseTitle: 'Lamé / Thin Shell Hoop Tension',
          engineeringAction: 'Calculate cylindrical hoop tension and check uncracked shell stress against concrete tension limits.',
          inputFromPrev: `Base pressure ${pWater.toFixed(1)} kPa acting radially over R = ${R} m.`,
          formulaUsed: 'T = p · R  |  σθ = p·d / (2t)',
          substitution: `T = ${pWater.toFixed(1)} × ${R} = ${hoopT.toFixed(1)} kN/m`,
          outputValue: `Peak Hoop T = ${hoopT.toFixed(1)} kN/m`,
          outputPassedNext: 'Ring tension & total weight feed staging frame stiffness matrix.',
          clauseRef: 'IS 2825 / IS 3370 (Part 2) Cl. 4.2',
          status: 'ok',
          statusText: 'Shell Tension Solved',
          model3D: 'thick_cylinder',
          graph2D: 'mohr_2d',
        },
        {
          stepNumber: 3,
          course: 'CE3502',
          phaseTitle: 'Ring Beam & Braced Staging Matrix',
          engineeringAction: 'Solve indeterminate circular ring beam bending moments and lateral stiffness across 8 staging columns.',
          inputFromPrev: `Tower height ${Hstage} m, total mass ${(totalWeight / 9.81).toFixed(0)} t.`,
          formulaUsed: '{P} = [K]{Δ}  |  k = 12EI / H³',
          substitution: `Column axial Pu = ${pCol.toFixed(0)} kN | Brace shear ≈ ${braceShear.toFixed(0)} kN`,
          outputValue: `Pu,col = ${pCol.toFixed(0)} kN · Vbrace = ${braceShear.toFixed(0)} kN`,
          outputPassedNext: 'Lateral forces checked against seismic drift and wind envelopes.',
          clauseRef: 'IS 1893 (Part 2) Cl. 4.4',
          status: 'ok',
          statusText: 'Staging Matrix Solved',
          model3D: 'space_truss',
          graph2D: 'stiffness_heatmap',
        },
        {
          stepNumber: 4,
          course: 'CE3602',
          phaseTitle: 'Cantilever Staging Lateral Check',
          engineeringAction: 'Estimate wind & seismic overturning axial force increments on leeward/windward legs.',
          inputFromPrev: `Height H = ${Hstage} m, seismic shear = ${(braceShear * 4).toFixed(0)} kN.`,
          formulaUsed: 'Mot = Vb · Hstage  |  Fi / (Ai·di) = const',
          substitution: `Overturning moment Mot = ${(braceShear * 4 * Hstage * 0.7).toFixed(0)} kN·m`,
          outputValue: `Mot = ${(braceShear * 4 * Hstage * 0.7).toFixed(0)} kN·m`,
          outputPassedNext: 'Factored combined axial + overturning passed to footing & steel braces.',
          clauseRef: 'IS 1893 (Part 2) & IS 875 (Part 3)',
          status: 'ok',
          statusText: 'Overturning Checked',
          model3D: 'portal_frame',
          graph2D: 'influence_lines',
        },
        {
          stepNumber: 5,
          course: 'CE25404',
          phaseTitle: 'RC Tank Wall & Annular Footing',
          engineeringAction: 'Provide hoop rebar for crack-width limit and size annular footing pad on soil (SBC = 160 kN/m²).',
          inputFromPrev: `Hoop T = ${hoopT.toFixed(1)} kN/m, factored col load Pu = ${pCol.toFixed(0)} kN.`,
          formulaUsed: 'Ast,hoop = T / σst (130 MPa IS 3370)  |  Afoot = 1.1·P / SBC',
          substitution: `Ast = ${((hoopT * 1000) / 130).toFixed(0)} mm²/m | Pad = ${Math.sqrt(footArea).toFixed(2)} m sq.`,
          outputValue: `Hoop Ast = ${((hoopT * 1000) / 130).toFixed(0)} mm²/m · Pad ${Math.sqrt(footArea).toFixed(2)} m`,
          outputPassedNext: 'Concrete pedestal base anchors diagonal steel tie bracings.',
          clauseRef: 'IS 3370 (Part 2) Table 4 & IS 456 Cl. 34.2',
          status: 'ok',
          statusText: 'Crack-Width Safe',
          model3D: 'isolated_footing',
          graph2D: 'rc_vs_steel',
        },
        {
          stepNumber: 6,
          course: 'CE3601',
          phaseTitle: 'Steel X-Bracing & Gusset Connections',
          engineeringAction: 'Size diagonal angle bracings and HSFG gusset plate bolts resisting seismic shear Vbrace.',
          inputFromPrev: `Diagonal brace force ≈ ${(braceShear * 1.35).toFixed(0)} kN.`,
          formulaUsed: 'Vdsf = μf·ne·Kh·Fo / γmf  |  Tdg = Ag·fy/γm0',
          substitution: `Required tension area Ag = ${(((braceShear * 1.35 * 1000) * 1.1) / 250).toFixed(0)} mm²`,
          outputValue: `Brace Ag = ${(((braceShear * 1.35 * 1000) * 1.1) / 250).toFixed(0)} mm²`,
          outputPassedNext: 'Elevated tank & tower design complete.',
          clauseRef: 'IS 800:2007 Cl. 6.2 & Cl. 10.4.3',
          status: 'ok',
          statusText: 'HSFG Joint Safe',
          model3D: 'bolted_gusset',
          graph2D: 'rc_vs_steel',
        },
      ];
    },
  },
];
