import { useEffect, useRef } from "react";
import * as THREE from "three";

interface OrbitOfKnowledgeProps {
  className?: string;
  reduced?: boolean;
}

interface OrbitSpec {
  k: "m" | "p" | "c" | "b";
  a: number;
  b: number;
  r: [number, number, number];
  sp: number;
  v: number;
  n: string;
  s: [SymbolKey, string, string][];
}

type SymbolKey =
  | "integ"
  | "pi"
  | "dx"
  | "fma"
  | "atom"
  | "flask"
  | "mol"
  | "na"
  | "dna"
  | "cell";

interface SymbolState {
  g: THREE.Group;
  o: OrbitSpec;
  topic: string;
  blurb: string;
  th: number;
  v: number;
  hv: number;
  h: number;
  ph: number;
  col: number;
  mats: THREE.MeshStandardMaterial[];
  bb: THREE.Object3D[];
}

const FALLBACK_SVG =
  '<svg viewBox="0 0 380 270" fill="none" stroke="#9aa3b5" stroke-width="1.5" style="position:absolute;inset:0;width:100%;height:100%;display:block"><ellipse cx="190" cy="135" rx="150" ry="62" transform="rotate(-18 190 135)"/><ellipse cx="190" cy="135" rx="130" ry="50" transform="rotate(32 190 135)"/><ellipse cx="190" cy="135" rx="105" ry="40" transform="rotate(-62 190 135)"/><circle cx="190" cy="135" r="34" fill="#e6ecfb" stroke="#c4cde4"/><text x="190" y="147" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="36" fill="#243b7a" stroke="none">S</text></svg>';

const ACCENT_COLORS: Record<OrbitSpec["k"], number> = {
  m: 0x3563e9,
  p: 0x8b6cf0,
  c: 0x2a9d8f,
  b: 0x4caf6a,
};

const ORBITS: OrbitSpec[] = [
  {
    k: "m",
    a: 3.15,
    b: 1.5,
    r: [0.45, 0.3, 0.2],
    sp: 0.03,
    v: 0.26,
    n: "Mathematics",
    s: [
      ["integ", "Integration", "Area under a curve"],
      ["pi", "Geometry", "The constant π"],
      ["dx", "Differentiation", "Rates of change, d/dx"],
    ],
  },
  {
    k: "p",
    a: 2.75,
    b: 1.3,
    r: [-0.7, -0.2, 1],
    sp: -0.04,
    v: -0.22,
    n: "Physics",
    s: [
      ["fma", "Newton's second law", "Force equals mass times acceleration"],
      ["atom", "Atomic structure", "Nucleus and electron shells"],
    ],
  },
  {
    k: "c",
    a: 2.4,
    b: 1.1,
    r: [1.1, 0.5, -0.7],
    sp: 0.035,
    v: 0.3,
    n: "Chemistry",
    s: [
      ["flask", "Reactions", "Mixing and measuring in the lab"],
      ["mol", "Molecular bonding", "Atoms joined by shared electrons"],
      ["na", "Periodic table", "Sodium, element 11"],
    ],
  },
  {
    k: "b",
    a: 2,
    b: 1,
    r: [-0.2, 0.9, -1.2],
    sp: -0.03,
    v: -0.2,
    n: "Biology",
    s: [
      ["dna", "Genetics", "The DNA double helix"],
      ["cell", "Cell structure", "Nucleus and organelles"],
    ],
  },
];

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const toHex = (c: number) => "#" + c.toString(16).padStart(6, "0");

function mountOrbit(el: HTMLDivElement, forceReduced?: boolean): () => void {
  const reduced =
    forceReduced ||
    (typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const isCoarsePointer =
    typeof window !== "undefined" &&
    window.matchMedia("(pointer: coarse)").matches;

  let renderer: THREE.WebGLRenderer | undefined;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "low-power",
    });
  } catch {
    renderer = undefined;
  }

  if (!renderer) {
    el.insertAdjacentHTML("beforeend", FALLBACK_SVG);
    return () => {
      el.replaceChildren();
    };
  }

  // Cap DPR slightly lower on coarse/mobile screens to preserve battery & 60fps
  const maxDpr = isCoarsePointer ? 1.5 : 2;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const cv = renderer.domElement;
  cv.style.position = "absolute";
  cv.style.inset = "0";
  cv.style.width = "100%";
  cv.style.height = "100%";
  cv.style.display = "block";
  el.appendChild(cv);

  const tip = document.createElement("div");
  tip.className =
    "pointer-events-none absolute whitespace-nowrap rounded-[10px] border border-border-default bg-bg-elevated px-2.5 py-1 text-[12px] text-fg shadow-[0_6px_18px_rgba(20,20,40,0.1)] transition-opacity duration-150";
  tip.style.opacity = "0";
  tip.style.transform = "translate(-50%, -135%)";

  const chip = document.createElement("div");
  chip.className =
    "pointer-events-none absolute bottom-0 left-0 max-w-full rounded-[10px] border border-border-default bg-bg-elevated px-2.5 py-1 text-[11px] leading-[1.35] text-fg shadow-[0_6px_18px_rgba(20,20,40,0.1)] transition-opacity duration-200";
  chip.style.opacity = "0";

  el.append(tip, chip);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1.4, 0.1, 50);
  const rig = new THREE.Group();
  rig.scale.setScalar(0.86);
  scene.add(rig);

  // Studio environment: grey dome + soft boxes baked to PMREM for glass/chrome reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(20, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xdfe1e7, side: THREE.BackSide }),
    ),
  );
  const lightBoxes: [number, [number, number, number], [number, number]][] = [
    [0xffffff, [0, 8, 6], [12, 5]],
    [0xffffff, [-9, 2, 3], [3, 9]],
    [0xe0e9ff, [9, -1, 4], [2, 8]],
    [0xffffff, [0, -8, 2], [10, 2]],
  ];
  lightBoxes.forEach(([c, p, s]) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(...s),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(c).multiplyScalar(6),
        side: THREE.DoubleSide,
      }),
    );
    m.position.set(...p);
    m.lookAt(0, 0, 0);
    envScene.add(m);
  });
  const envRT = pmrem.fromScene(envScene, 0.04);
  scene.environment = envRT.texture;
  pmrem.dispose();
  envScene.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry?.dispose();
      if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
      else o.material?.dispose();
    }
  });

  const dirLight = new THREE.DirectionalLight(0xffffff, 0.5);
  dirLight.position.set(3, 5, 6);
  scene.add(dirLight);

  const M = (o: THREE.MeshStandardMaterialParameters) =>
    new THREE.MeshStandardMaterial(o);
  const G = (o: THREE.MeshPhysicalMaterialParameters) =>
    new THREE.MeshPhysicalMaterial(o);
  const chrome = () => M({ color: 0xdfe3ea, metalness: 1, roughness: 0.2 });

  // Nucleus: faceted glass crystal, chrome core, pulsing glow, floating S
  const nuc = new THREE.Group();
  rig.add(nuc);

  const og = new THREE.IcosahedronGeometry(0.82, 1);
  const outer = new THREE.Mesh(
    og,
    G({
      color: 0xeaf2ff,
      roughness: 0.05,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.3,
      flatShading: true,
      envMapIntensity: 1.7,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(og),
    new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.55,
    }),
  );
  const core = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3), chrome());
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0x9fc2ff,
    transparent: true,
    opacity: 0.4,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 16), glowMat);

  const sc = document.createElement("canvas");
  sc.width = sc.height = 128;
  const sctx = sc.getContext("2d");
  if (sctx) {
    sctx.font = "700 104px Georgia,serif";
    sctx.textAlign = "center";
    sctx.textBaseline = "middle";
    sctx.fillStyle = "#243b7a";
    sctx.fillText("S", 64, 72);
  }
  const st = new THREE.CanvasTexture(sc);
  st.colorSpace = THREE.SRGBColorSpace;
  const S = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: st, transparent: true, depthWrite: false }),
  );
  S.scale.setScalar(0.56);
  S.position.z = 0.42;
  nuc.add(core, glow, outer, edges, S);

  // Symbol builders
  const sph = new THREE.SphereGeometry(1, 20, 14);
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 8);
  const Y = new THREE.Vector3(0, 1, 0);

  const ball = (
    g: THREE.Group,
    p: [number, number, number],
    r: number,
    m: THREE.Material,
  ) => {
    const b = new THREE.Mesh(sph, m);
    b.position.set(...p);
    b.scale.setScalar(r);
    g.add(b);
  };

  const bond = (
    g: THREE.Group,
    a: THREE.Vector3,
    b: THREE.Vector3,
    m: THREE.Material,
    r = 0.016,
  ) => {
    const d = new THREE.Vector3().subVectors(b, a);
    const c = new THREE.Mesh(cyl, m);
    c.position.copy(a).addScaledVector(d, 0.5);
    c.scale.set(r, d.length(), r);
    c.quaternion.setFromUnitVectors(Y, d.clone().normalize());
    g.add(c);
  };

  const tile = (col: number, draw: (x: CanvasRenderingContext2D) => void) => {
    const c = document.createElement("canvas");
    c.width = c.height = 160;
    const x = c.getContext("2d");
    if (x) {
      x.fillStyle = "#f6f7f9";
      x.fillRect(0, 0, 160, 160);
      x.strokeStyle = toHex(col);
      x.globalAlpha = 0.35;
      x.lineWidth = 4;
      x.strokeRect(8, 8, 144, 144);
      x.globalAlpha = 1;
      x.fillStyle = toHex(col);
      x.textAlign = "center";
      x.textBaseline = "middle";
      draw(x);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    const e = M({ color: 0xd5d9e0, metalness: 1, roughness: 0.22 });
    const f = M({ map: t, roughness: 0.4 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.64, 0.1), [
      e,
      e,
      e,
      e,
      f,
      e,
    ]);
    m.userData.bb = 1;
    const g = new THREE.Group();
    g.add(m);
    return g;
  };

  const txt =
    (s: string, f: string, y = 84) =>
    (x: CanvasRenderingContext2D) => {
      x.font = f;
      x.fillText(s, 80, y);
    };

  const glass = (c: number) =>
    G({
      color: c,
      roughness: 0.05,
      metalness: 0,
      clearcoat: 1,
      transparent: true,
      opacity: 0.38,
      side: THREE.DoubleSide,
      depthWrite: false,
      envMapIntensity: 1.5,
    });

  const builders: Record<SymbolKey, () => THREE.Group> = {
    integ: () =>
      tile(ACCENT_COLORS.m, txt("∫", "italic 700 112px Georgia,serif", 88)),
    pi: () => tile(ACCENT_COLORS.m, txt("π", "700 100px Georgia,serif", 88)),
    dx: () =>
      tile(ACCENT_COLORS.m, txt("d/dx", "italic 700 50px Georgia,serif", 86)),
    fma: () => tile(ACCENT_COLORS.p, txt("F=ma", "700 52px Georgia,serif", 86)),
    na: () =>
      tile(ACCENT_COLORS.c, (x) => {
        x.font = "600 26px Inter,sans-serif";
        x.fillText("11", 30, 32);
        x.font = "700 74px Georgia,serif";
        x.fillText("Na", 80, 88);
        x.font = "500 20px Inter,sans-serif";
        x.fillText("Sodium", 80, 132);
      }),
    atom: () => {
      const g = new THREE.Group();
      const v = M({ color: ACCENT_COLORS.p, roughness: 0.3 });
      const c = chrome();
      const rg = new THREE.TorusGeometry(0.22, 0.008, 6, 48);
      ball(g, [0, 0, 0], 0.07, v);
      const rings = [0, 1, 2].map((i) => {
        const r = new THREE.Group();
        r.rotation.set(i * 1.05, i * 0.6, 0);
        r.add(new THREE.Mesh(rg, c));
        ball(r, [0.22, 0, 0], 0.03, v);
        g.add(r);
        return r;
      });
      g.userData.upd = (d: number) =>
        rings.forEach((r, i) => {
          r.rotation.z += d * (1.4 + i * 0.5);
        });
      return g;
    },
    flask: () => {
      const g = new THREE.Group();
      const P = (a: [number, number][]) =>
        a.map(([r, y]) => new THREE.Vector2(r, y));
      g.add(
        new THREE.Mesh(
          new THREE.LatheGeometry(
            P([
              [0, -0.2],
              [0.2, -0.2],
              [0.23, -0.17],
              [0.07, 0.08],
              [0.07, 0.2],
              [0.1, 0.21],
            ]),
            28,
          ),
          glass(0xd8f3ef),
        ),
      );
      g.add(
        new THREE.Mesh(
          new THREE.LatheGeometry(
            P([
              [0, -0.18],
              [0.19, -0.18],
              [0.15, -0.07],
              [0, -0.07],
            ]),
            28,
          ),
          M({
            color: ACCENT_COLORS.c,
            roughness: 0.3,
            transparent: true,
            opacity: 0.85,
          }),
        ),
      );
      g.userData.spin = 1;
      return g;
    },
    mol: () => {
      const g = new THREE.Group();
      const s = M({ color: 0xdfe3ea, metalness: 0.9, roughness: 0.2 });
      const t = M({ color: ACCENT_COLORS.c, roughness: 0.25, metalness: 0.2 });
      ball(g, [0, 0, 0], 0.1, t);
      const pts: [number, number, number][] = [
        [0.2, 0.12, 0.08],
        [-0.2, 0.1, 0.1],
        [0.02, -0.2, 0.12],
        [-0.02, 0.08, -0.22],
      ];
      pts.forEach((p) => {
        ball(g, p, 0.065, s);
        bond(g, new THREE.Vector3(), new THREE.Vector3(...p), s);
      });
      g.userData.spin = 1;
      return g;
    },
    dna: () => {
      const g = new THREE.Group();
      const a = M({ color: ACCENT_COLORS.b, roughness: 0.3 });
      const s = M({ color: 0xdfe3ea, metalness: 1, roughness: 0.2 });
      for (let i = 0; i < 14; i++) {
        const y = (i - 6.5) * 0.058;
        const t = i * 0.6;
        const p = new THREE.Vector3(Math.cos(t) * 0.1, y, Math.sin(t) * 0.1);
        const q = new THREE.Vector3(-p.x, y, -p.z);
        ball(g, [p.x, p.y, p.z], 0.026, a);
        ball(g, [q.x, q.y, q.z], 0.026, s);
        bond(g, p, q, s, 0.006);
      }
      g.scale.setScalar(1.25);
      g.userData.spin = 1;
      return g;
    },
    cell: () => {
      const g = new THREE.Group();
      const w = new THREE.Mesh(sph, glass(0xcdeed6));
      w.scale.setScalar(0.21);
      g.add(w);
      const n = M({ color: 0x2f7d4a, roughness: 0.4 });
      ball(g, [0, 0, 0], 0.08, n);
      const organelles: [number, number, number][] = [
        [0.12, 0.08, 0.06],
        [-0.1, -0.1, 0.08],
        [0.05, -0.12, -0.1],
      ];
      organelles.forEach((p) =>
        ball(g, p, 0.03, M({ color: ACCENT_COLORS.b, roughness: 0.4 })),
      );
      g.userData.spin = 1;
      return g;
    },
  };

  // Orbits and symbols
  const syms: SymbolState[] = [];
  const hits: THREE.Mesh[] = [];
  const spins: [THREE.Group, number][] = [];
  const hitGeo = new THREE.SphereGeometry(0.46, 8, 6);

  ORBITS.forEach((o) => {
    const tilt = new THREE.Group();
    const spin = new THREE.Group();
    tilt.rotation.set(...o.r);
    tilt.add(spin);
    rig.add(tilt);
    spins.push([spin, o.sp]);

    const pts = Array.from(
      { length: 96 },
      (_, i) =>
        new THREE.Vector3(
          o.a * Math.cos((i / 96) * 6.2832),
          o.b * Math.sin((i / 96) * 6.2832),
          0,
        ),
    );
    const cv3 = new THREE.CatmullRomCurve3(pts, true);
    const acc = ACCENT_COLORS[o.k];
    spin.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(cv3, 160, 0.012, 6, true),
        M({
          color: new THREE.Color(0xcfd4dc).lerp(new THREE.Color(acc), 0.45),
          metalness: 0.85,
          roughness: 0.3,
        }),
      ),
      new THREE.Mesh(
        new THREE.TubeGeometry(cv3, 96, 0.035, 6, true),
        new THREE.MeshBasicMaterial({
          color: acc,
          transparent: true,
          opacity: 0.07,
          depthWrite: false,
        }),
      ),
    );

    o.s.forEach(([b, topic, blurb], i) => {
      const g = builders[b]();
      const h = new THREE.Mesh(
        hitGeo,
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      const s: SymbolState = {
        g,
        o,
        topic,
        blurb,
        th: (i / o.s.length) * 6.2832 + o.a,
        v: o.v,
        hv: 0,
        h: 0,
        ph: syms.length * 1.7,
        col: acc,
        mats: [],
        bb: [],
      };
      h.userData.s = s;
      g.add(h);
      hits.push(h);
      g.traverse((c) => {
        if (c.userData.bb) s.bb.push(c);
        if (c instanceof THREE.Mesh) {
          const mats = Array.isArray(c.material) ? c.material : [c.material];
          mats.forEach((m) => {
            if (m instanceof THREE.MeshStandardMaterial) {
              s.mats.push(m);
            }
          });
        }
      });
      s.mats.forEach((m) => m.emissive.set(acc));
      spin.add(g);
      syms.push(s);
    });
  });

  // Drifting particles
  const N = 70;
  const pa = new Float32Array(N * 3);
  const base = Array.from({ length: N }, () => [
    (Math.random() - 0.5) * 6.6,
    (Math.random() - 0.5) * 4.4,
    (Math.random() - 0.5) * 3.4,
    Math.random() * 6,
  ]);
  const pc = document.createElement("canvas");
  pc.width = pc.height = 32;
  const pctx = pc.getContext("2d");
  if (pctx) {
    const r = pctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    r.addColorStop(0, "#fff");
    r.addColorStop(1, "rgba(255,255,255,0)");
    pctx.fillStyle = r;
    pctx.fillRect(0, 0, 32, 32);
  }
  const pgm = new THREE.BufferGeometry();
  pgm.setAttribute("position", new THREE.BufferAttribute(pa, 3));
  rig.add(
    new THREE.Points(
      pgm,
      new THREE.PointsMaterial({
        size: 0.09,
        map: new THREE.CanvasTexture(pc),
        color: 0x7f8aa6,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      }),
    ),
  );

  // Interaction
  const rc = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  const px = { x: 0, y: 0, in: false, touch: false };
  let gx = 0;
  let gy = 0;
  let hov: SymbolState | null = null;
  let sel: SymbolState | null = null;
  let t = reduced ? 6 : 0;
  let last = 0;
  let raf = 0;
  let inViewport = true;
  let sectionVisible = true;
  let disposed = false;

  const isVisible = () =>
    !disposed && inViewport && sectionVisible && !document.hidden;

  const wake = () => {
    if (!raf && isVisible()) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };

  const track = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    px.touch = e.pointerType === "touch";
    if (!px.touch) {
      gx = clamp(
        (e.clientX - r.left - r.width / 2) / (window.innerWidth / 2),
        -1,
        1,
      );
      gy = clamp(
        (e.clientY - r.top - r.height / 2) / (window.innerHeight / 2),
        -1,
        1,
      );
    }
    px.x = e.clientX - r.left;
    px.y = e.clientY - r.top;
    px.in =
      !px.touch &&
      px.x >= 0 &&
      px.y >= 0 &&
      px.x <= r.width &&
      px.y <= r.height;
    ptr.set((px.x / r.width) * 2 - 1, -(px.y / r.height) * 2 + 1);
    if (reduced) wake();
  };

  const pick = (): SymbolState | null => {
    rc.setFromCamera(ptr, cam);
    const h = rc.intersectObjects(hits, false)[0];
    return h ? (h.object.userData.s as SymbolState) : null;
  };

  const click = (e: MouseEvent) => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    px.x = e.clientX - r.left;
    px.y = e.clientY - r.top;
    ptr.set((px.x / r.width) * 2 - 1, -(px.y / r.height) * 2 + 1);
    sel = pick();
    const s = sel;
    chip.style.opacity = s ? "1" : "0";
    if (s) {
      chip.innerHTML = `<i style="display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:6px;background:${toHex(s.col)}"></i><b>${s.o.n} — ${s.topic}.</b> ${s.blurb}`;
    }
    if (reduced) wake();
  };

  window.addEventListener("pointermove", track, { passive: true });
  el.addEventListener("click", click);

  const ro = new ResizeObserver(() => {
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h || !renderer) return;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.position.z = 9.8 * Math.max(1, 1.4 / cam.aspect);
    cam.updateProjectionMatrix();
    if (reduced) wake();
  });
  ro.observe(el);

  const io = new IntersectionObserver(([entry]) => {
    inViewport = entry.isIntersecting;
    if (inViewport) wake();
  });
  io.observe(el);

  // Pause rendering when Landing's hero layer fades to visibility: hidden
  const heroSection = el.closest("section");
  let mo: MutationObserver | undefined;
  if (heroSection) {
    sectionVisible = heroSection.style.visibility !== "hidden";
    mo = new MutationObserver(() => {
      const next = heroSection.style.visibility !== "hidden";
      if (next !== sectionVisible) {
        sectionVisible = next;
        if (sectionVisible) wake();
      }
    });
    mo.observe(heroSection, { attributes: true, attributeFilter: ["style"] });
  }

  const onVisibilityChange = () => {
    if (!document.hidden) wake();
  };
  document.addEventListener("visibilitychange", onVisibilityChange);

  const onContextLost = (e: Event) => {
    e.preventDefault();
    dispose();
    el.insertAdjacentHTML("beforeend", FALLBACK_SVG);
  };
  cv.addEventListener("webglcontextlost", onContextLost);

  function tick(now: number) {
    raf = 0;
    if (!isVisible() || !renderer) return;

    const dt = reduced ? 0 : Math.min((now - last) / 1000 || 0, 0.05);
    last = now;
    t += dt;

    const k = reduced ? 1 : 1 - Math.exp(-dt * 8);
    const kp = reduced ? 1 : 1 - Math.exp(-dt * 3);

    rig.rotation.y += ((reduced ? 0 : gx * 0.32) - rig.rotation.y) * kp;
    rig.rotation.x += ((reduced ? 0 : gy * 0.2) - rig.rotation.x) * kp;

    const p = 0.5 + 0.5 * Math.sin(t * 1.4);
    glow.scale.setScalar(1 + 0.1 * p);
    glowMat.opacity = 0.3 + 0.22 * p;
    core.rotation.y = t * 0.3;
    core.rotation.x = t * 0.2;
    outer.rotation.y = edges.rotation.y = t * 0.08;

    spins.forEach(([s, v]) => {
      s.rotation.z += dt * v;
    });

    hov = px.in ? pick() : null;
    cv.style.cursor = hov ? "pointer" : "";

    syms.forEach((s) => {
      s.hv += ((s === hov ? 1 : 0) - s.hv) * k;
      s.h += ((s === hov || s === sel ? 1 : 0) - s.h) * k;
      s.th += dt * s.v * (1 - 0.75 * s.hv);
      const a = s.o.a;
      const b = s.o.b;
      s.g.position.set(
        a * Math.cos(s.th),
        b * Math.sin(s.th),
        Math.sin(t * 0.9 + s.ph) * 0.12,
      );
      s.g.scale.setScalar(1 + 0.32 * s.h);
      s.mats.forEach((m) => {
        m.emissiveIntensity = 0.4 * s.h;
      });
      const u = s.g.userData;
      if (u.spin) s.g.rotation.y += dt * 0.7;
      if (typeof u.upd === "function") u.upd(dt);
    });

    scene.updateMatrixWorld();
    syms.forEach((s) =>
      s.bb.forEach((m) => {
        m.lookAt(cam.position);
        m.rotateY(Math.sin(t * 0.7 + s.ph) * 0.22);
        m.rotateX(Math.sin(t * 0.5 + s.ph) * 0.12);
      }),
    );

    for (let i = 0; i < N; i++) {
      const q = base[i];
      pa[i * 3] = q[0] + Math.sin(t * 0.2 + q[3]) * 0.3;
      pa[i * 3 + 1] = q[1] + Math.sin(t * 0.25 + q[3] * 2) * 0.25;
      pa[i * 3 + 2] = q[2] + Math.cos(t * 0.18 + q[3]) * 0.3;
    }
    pgm.attributes.position.needsUpdate = true;

    if (hov && !px.touch) {
      tip.textContent = `${hov.o.n} — ${hov.topic}`;
      tip.style.left = clamp(px.x, 70, el.clientWidth - 70) + "px";
      tip.style.top = px.y + "px";
      tip.style.opacity = "1";
    } else {
      tip.style.opacity = "0";
    }

    cam.lookAt(0, 0, 0);
    renderer.render(scene, cam);
    if (!reduced) raf = requestAnimationFrame(tick);
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf);
    raf = 0;
    window.removeEventListener("pointermove", track);
    el.removeEventListener("click", click);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    cv.removeEventListener("webglcontextlost", onContextLost);
    ro.disconnect();
    io.disconnect();
    mo?.disconnect();

    scene.traverse((o) => {
      if (
        o instanceof THREE.Mesh ||
        o instanceof THREE.LineSegments ||
        o instanceof THREE.Points
      ) {
        o.geometry?.dispose();
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m) => {
          if (!m) return;
          if ("map" in m && m.map instanceof THREE.Texture) m.map.dispose();
          m.dispose();
        });
      }
    });
    hitGeo.dispose();
    sph.dispose();
    cyl.dispose();
    envRT.dispose();
    scene.environment = null;
    renderer?.dispose();
    renderer?.forceContextLoss();
    el.replaceChildren();
  }

  wake();
  return dispose;
}

export function OrbitOfKnowledge({
  className = "",
  reduced = false,
}: OrbitOfKnowledgeProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    return mountOrbit(el, reduced);
  }, [reduced]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="Interactive 3D model: a glass nucleus orbited by mathematics, physics, chemistry and biology symbols"
      className={`relative touch-pan-y select-none before:pointer-events-none before:absolute before:bottom-[1%] before:left-[20%] before:right-[20%] before:h-[12%] before:bg-[radial-gradient(closest-side,rgba(30,30,60,0.16),transparent)] before:content-[""] ${className}`}
    />
  );
}
