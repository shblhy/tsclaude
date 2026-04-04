/**
 * Barnsley Fern - Iterated Function System (IFS) fractal
 * Uses four affine transformations applied randomly with given probabilities
 */

export interface Point2D { x: number; y: number; }

export interface IFSTransform {
  a: number; b: number; c: number; d: number;
  e: number; f: number; // translation
  prob: number; // probability weight
}

// Classic Barnsley fern IFS parameters
const BARNSLEY_IFS: IFSTransform[] = [
  { a: 0,    b: 0,     c: 0,    d: 0.16,  e: 0,   f: 0,    prob: 0.01 },
  { a: 0.85, b: 0.04,  c: -0.04, d: 0.85, e: 0,   f: 1.60, prob: 0.85 },
  { a: 0.20, b: -0.26, c: 0.23,  d: 0.22, e: 0,   f: 1.60, prob: 0.07 },
  { a: -0.15, b: 0.28, c: 0.26,  d: 0.24, e: 0,   f: 0.44, prob: 0.07 },
];

/**
 * Generate fern points using custom IFS transforms
 */
export function barnsleyFernCustom(
  transforms: IFSTransform[],
  iterations: number,
  seed = 42
): Point2D[] {
  // Normalize probabilities into cumulative distribution
  const totalProb = transforms.reduce((s, t) => s + t.prob, 0);
  const cumulative: number[] = [];
  let cum = 0;
  for (const t of transforms) {
    cum += t.prob / totalProb;
    cumulative.push(cum);
  }

  // Simple LCG random
  let rng = seed >>> 0;
  const rand = () => {
    rng = (rng * 1664525 + 1013904223) >>> 0;
    return rng / 0x100000000;
  };

  const points: Point2D[] = [];
  let x = 0, y = 0;

  for (let i = 0; i < iterations; i++) {
    const r = rand();
    const idx = cumulative.findIndex(c => r <= c);
    const t = transforms[idx >= 0 ? idx : transforms.length - 1];
    const nx = t.a * x + t.b * y + t.e;
    const ny = t.c * x + t.d * y + t.f;
    x = nx; y = ny;
    points.push({ x, y });
  }
  return points;
}

/**
 * Generate classic Barnsley fern fractal points
 */
export function barnsleyFernPoints(iterations: number, seed = 42): Point2D[] {
  return barnsleyFernCustom(BARNSLEY_IFS, iterations, seed);
}
