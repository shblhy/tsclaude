// Multipoint Polynomial Evaluation
// Evaluates polynomial p of degree n at m points in O((n+m) log^2(n+m)) using:
// 1. Build subproduct tree of (x - x_i) products bottom-up
// 2. Reduce p modulo each subproduct top-down
// 3. Leaf remainders are the evaluations
// For simplicity, this implementation uses divide-and-conquer O(n*m/2 + m log m)
// suitable for moderate sizes

/** Evaluate polynomial (coeff[0] = constant) at x using Horner's method */
export function polyEval(poly: number[], x: number): number {
  let result = 0;
  for (let i = poly.length - 1; i >= 0; i--) {
    result = result * x + poly[i];
  }
  return result;
}

/** Polynomial multiplication (naive O(n*m)) */
function polyMul(a: number[], b: number[]): number[] {
  if (a.length === 0 || b.length === 0) return [];
  const result = new Array(a.length + b.length - 1).fill(0);
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) {
      result[i + j] += a[i] * b[j];
    }
  }
  return result;
}

/** Polynomial remainder p mod d (polynomial long division) */
function polyRem(p: number[], d: number[]): number[] {
  let rem = [...p];
  const dd = d.length - 1; // degree of divisor
  for (let i = rem.length - 1; i >= dd; i--) {
    const coeff = rem[i] / d[dd];
    for (let j = 0; j <= dd; j++) {
      rem[i - j] -= coeff * d[dd - j];
    }
  }
  // Trim leading zeros
  let end = dd - 1;
  while (end > 0 && Math.abs(rem[end]) < 1e-12) end--;
  return rem.slice(0, end + 1);
}

/** Build subproduct tree: tree[level][i] = product of (x - x_j) for leaf range */
function buildSubproductTree(points: number[]): number[][][] {
  const n = points.length;
  let level: number[][] = points.map(x => [-x, 1]); // (x - x_i)
  const tree: number[][][] = [level];

  while (level.length > 1) {
    const next: number[][] = [];
    for (let i = 0; i < level.length; i += 2) {
      if (i + 1 < level.length) {
        next.push(polyMul(level[i], level[i + 1]));
      } else {
        next.push(level[i]);
      }
    }
    tree.push(next);
    level = next;
  }
  return tree;
}

/** Multipoint evaluation via subproduct tree */
export function multipointEval(poly: number[], points: number[]): number[] {
  if (points.length === 0) return [];
  if (poly.length === 0) return new Array(points.length).fill(0);

  const n = points.length;

  // For small cases, use direct evaluation
  if (n <= 8 || poly.length <= 4) {
    return points.map(x => polyEval(poly, x));
  }

  const tree = buildSubproductTree(points);

  // Top-down reduction
  // Start with poly reduced by root of subproduct tree
  let remLevel: number[][] = [polyRem(poly, tree[tree.length - 1][0])];

  for (let level = tree.length - 2; level >= 0; level--) {
    const nextRem: number[][] = [];
    for (let i = 0; i < remLevel.length; i++) {
      const left = 2 * i;
      const right = 2 * i + 1;
      nextRem.push(polyRem(remLevel[i], tree[level][left]));
      if (right < tree[level].length) {
        nextRem.push(polyRem(remLevel[i], tree[level][right]));
      }
    }
    remLevel = nextRem;
  }

  // Each leaf remainder is a constant = p(x_i)
  return remLevel.map((r, i) => {
    if (r.length === 0) return 0;
    // Evaluate the small remainder at the point (should be constant)
    return polyEval(r, points[i]);
  });
}
