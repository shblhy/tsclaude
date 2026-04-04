/**
 * Numerical Integration Methods
 * Simpson's Rule: O(h^4) accuracy, composite form for n intervals
 * Adaptive Simpson: recursively halves interval until error tolerance met
 * Gauss-Legendre: 5-point quadrature for high precision on smooth functions
 */

export function simpsonIntegrate(
  f: (x: number) => number,
  a: number,
  b: number,
  n = 1000,
): number {
  if (n % 2 !== 0) n++;
  const h = (b - a) / n;
  let sum = f(a) + f(b);
  for (let i = 1; i < n; i++) {
    const x = a + i * h;
    sum += (i % 2 === 0 ? 2 : 4) * f(x);
  }
  return (h / 3) * sum;
}

function simpsonError(
  f: (x: number) => number,
  a: number,
  b: number,
): [number, number] {
  const mid = (a + b) / 2;
  const whole = ((b - a) / 6) * (f(a) + 4 * f(mid) + f(b));
  const left = ((mid - a) / 6) * (f(a) + 4 * f((a + mid) / 2) + f(mid));
  const right = ((b - mid) / 6) * (f(mid) + 4 * f((mid + b) / 2) + f(b));
  return [whole, left + right];
}

function adaptiveHelper(
  f: (x: number) => number,
  a: number,
  b: number,
  tolerance: number,
  depth: number,
): number {
  const [whole, split] = simpsonError(f, a, b);
  const error = Math.abs(split - whole) / 15;
  if (error < tolerance || depth <= 0) return split + (split - whole) / 15;
  const mid = (a + b) / 2;
  return (
    adaptiveHelper(f, a, mid, tolerance / 2, depth - 1) +
    adaptiveHelper(f, mid, b, tolerance / 2, depth - 1)
  );
}

export function simpsonAdaptive(
  f: (x: number) => number,
  a: number,
  b: number,
  tolerance = 1e-8,
): number {
  return adaptiveHelper(f, a, b, tolerance, 50);
}

// 5-point Gauss-Legendre quadrature nodes and weights on [-1, 1]
const GL_NODES = [
  -0.906179845938664, -0.538469310105683, 0,
  0.538469310105683, 0.906179845938664,
];
const GL_WEIGHTS = [
  0.236926885056189, 0.478628670499366, 0.568888888888889,
  0.478628670499366, 0.236926885056189,
];

export function gaussLegendre(
  f: (x: number) => number,
  a: number,
  b: number,
): number {
  const mid = (a + b) / 2;
  const half = (b - a) / 2;
  let sum = 0;
  for (let i = 0; i < GL_NODES.length; i++) {
    sum += GL_WEIGHTS[i] * f(mid + half * GL_NODES[i]);
  }
  return half * sum;
}
