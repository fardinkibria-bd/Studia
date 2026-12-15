import { PIECE_COUNT } from "@/components/landing/PuzzleLogo";

const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ez = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

// [x, y, scale, rotZ, rotY, rotX]
type WaypointPose = [number, number, number, number, number, number];
export type Waypoint = [number, WaypointPose];

const PIECE_TIMING: [number, number][] = [
  [0.24, 0.3],
  [0.45, 0.5],
  [0.63, 0.68],
  [0.85, 0.89],
];

export const PUZZLE_BOX_SIZE = 248;
export const PUZZLE_HALF_BOX = 124;

export function buildPieceWaypoints(
  slotCenter: { x: number; y: number; width: number },
  W: number,
  H: number,
): Waypoint[][] {
  const mobile = W < 768;
  const sl: WaypointPose = [
    slotCenter.x,
    slotCenter.y,
    slotCenter.width / 200,
    0,
    0,
    0,
  ];
  const ce: WaypointPose = [W / 2, H * 0.5, mobile ? 1.05 : 1.5, 0, 0, 0];

  return [0, 1, 2, 3].map((i) => {
    const a = i % 2 ? 1 : -1;
    const b = i < 2 ? -1 : 1;
    const ex: WaypointPose = [
      W / 2 + a * (mobile ? 48 : 72),
      H * 0.5 + b * (mobile ? 48 : 72),
      mobile ? 1.05 : 1.5,
      a * b * -9,
      a * 16,
      b * -12,
    ];
    const wt: WaypointPose = [
      W * (i % 2 ? 0.965 : 0.035),
      H * (i < 2 ? 0.15 : 0.93),
      mobile ? 0.22 : 0.3,
      a * 20,
      0,
      0,
    ];
    const dk: WaypointPose = [
      W * (i % 2 ? 0.92 : 0.08),
      H * (i < 2 ? 0.2 : 0.86),
      mobile ? 0.38 : 0.55,
      a * -8,
      0,
      0,
    ];
    const fi: WaypointPose = [W / 2, H * 0.38, mobile ? 0.54 : 0.72, 0, 0, 0];
    const [fs, td] = PIECE_TIMING[i];
    return [
      [0, sl],
      [0.06, sl],
      [0.14, ce],
      [0.2, ex],
      [Math.min(fs, 0.24), wt],
      [fs, wt],
      [td, dk],
      [0.925, dk],
      [0.97, fi],
      [1, fi],
    ];
  });
}

export function applyPuzzleFrame(
  nodes: (HTMLDivElement | null)[],
  waypoints: Waypoint[][],
  P: number,
) {
  for (let i = 0; i < PIECE_COUNT; i++) {
    const el = nodes[i];
    const w = waypoints[i];
    if (!el || !w || w.length < 2) continue;
    let k = 0;
    while (k < w.length - 2 && P > w[k + 1][0]) k++;
    const [t0, a] = w[k];
    const [t1, b] = w[k + 1];
    const u = t1 > t0 ? ez(cl((P - t0) / (t1 - t0))) : 1;
    const v = a.map((x, j) => x + (b[j] - x) * u);
    const [fs, td] = PIECE_TIMING[i];
    const g = cl(
      1 - Math.abs((P - (fs + td) / 2) / ((td - fs) / 2 + 0.05)),
      0,
      1,
    );
    el.style.transform = `translate3d(${v[0] - PUZZLE_HALF_BOX}px,${v[1] - PUZZLE_HALF_BOX}px,0) rotateX(${v[5]}deg) rotateY(${v[4]}deg) rotateZ(${v[3]}deg) scale(${v[2]})`;
    el.style.filter = `drop-shadow(0 10px 14px rgba(30,64,175,.25)) drop-shadow(0 0 ${g * 22}px rgba(56,189,248,${g * 0.9}))`;
  }
}
