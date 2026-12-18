import { clamp, ramp } from "./art.js";

export type Bezier = readonly [number, number, number, number];
export type Curve = "ease-out" | "linear" | "smooth" | Bezier;

export interface MotionOptions {
  /** Extra CSS pixels beyond one full icon size, measured from its center. */
  reach?: number;
  /** Response to approach, independent of hover and pressure. */
  curve?: Curve;
  /** Playback and response speed, from 0.25× to 3×. */
  tempo?: number;
  /** System reduce-motion always wins. */
  motion?: "system" | "reduced";
}

export const defaults: Readonly<Required<MotionOptions>> = Object.freeze({
  reach: 69, curve: "ease-out", tempo: 1, motion: "system",
});
export const releaseMs = 560;

export function resolveMotion(options: MotionOptions): Required<MotionOptions> {
  const { reach, tempo, curve, motion } = { ...defaults, ...options };
  if (!Number.isFinite(reach) || reach < 0) throw new RangeError("Reach must be a non-negative distance in CSS pixels.");
  if (!Number.isFinite(tempo) || tempo < .25 || tempo > 3) throw new RangeError("Tempo must be between 0.25 and 3.");
  if (motion !== "system" && motion !== "reduced") throw new RangeError("Use system or reduced motion.");
  if (curve === "ease-out" || curve === "linear" || curve === "smooth") return { reach, tempo, curve, motion };
  if (!Array.isArray(curve) || curve.length !== 4 || !curve.every(n => Number.isFinite(n) && n >= 0 && n <= 1)) {
    throw new RangeError("Use a curve preset or four Bézier coordinates between 0 and 1.");
  }
  return { reach, tempo, curve: [curve[0], curve[1], curve[2], curve[3]], motion };
}

function cubic(t: number, a: number, b: number) {
  const u = 1 - t;
  return 3 * u * u * t * a + 3 * u * t * t * b + t * t * t;
}

/** Evaluate a motion curve at a fraction of the approach distance. */
export function response(progress: number, curve: Curve = defaults.curve) {
  const p = clamp(progress);
  if (p === 0 || p === 1 || curve === "linear") return p;
  if (curve === "ease-out") return 3 * p / (1 + 2 * p);
  if (curve === "smooth") return ramp(p, 0, 1);
  // Invert x(t) before reading y(t). Bisection stays stable at vertical tangents.
  let lo = 0, hi = 1;
  for (let i = 0; i < 16; i++) {
    const t = (lo + hi) / 2;
    if (cubic(t, curve[0], curve[2]) < p) lo = t;
    else hi = t;
  }
  return cubic((lo + hi) / 2, curve[1], curve[3]);
}

export function proximity(distance: number, size: number, reach = defaults.reach, curve: Curve = defaults.curve) {
  const radius = reach + size;
  if (distance >= radius) return 0;
  if (distance <= size / 2) return 1;
  return response((radius - distance) / (radius - size / 2), curve);
}
