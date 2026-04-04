/**
 * Sierpinski Triangle - classic fractal using Pascal's triangle mod 2
 * and chaos game algorithm
 */

export interface Point2D { x: number; y: number; }

/**
 * Check if cell (row, col) is filled using Pascal's triangle mod 2 rule
 * A point is in the Sierpinski triangle iff C(row, col) is odd
 */
export function isSierpinskiPoint(row: number, col: number): boolean {
  // Kummer's theorem: C(n,k) is odd iff no carry when adding k and (n-k) in binary
  return (col & (row - col)) === 0 && col >= 0 && col <= row;
}

/**
 * Generate ASCII representation of Sierpinski triangle up to given depth
 * Returns array of row strings
 */
export function sierpinskiTriangle(depth: number): string[] {
  const size = (1 << depth); // 2^depth
  const rows: string[] = [];
  for (let r = 0; r < 2 * size - 1; r += 2) {
    const row = r >> 1;
    const rowStr = Array.from({ length: row + 1 }, (_, col) =>
      isSierpinskiPoint(row, col) ? "*" : " "
    ).join(" ");
    rows.push(rowStr);
  }
  return rows;
}

/**
 * Chaos game algorithm to generate Sierpinski triangle points
 * Repeatedly moves halfway between current point and a random vertex
 */
export function sierpinskiChaosGame(iterations: number, seed = 42): Point2D[] {
  // Three vertices of equilateral triangle
  const vertices: Point2D[] = [
    { x: 0.5, y: 1.0 },
    { x: 0.0, y: 0.0 },
    { x: 1.0, y: 0.0 },
  ];

  // Simple LCG for deterministic output
  let rng = seed;
  const rand = () => {
    rng = (rng * 1664525 + 1013904223) >>> 0;
    return rng / 0xffffffff;
  };

  let cur: Point2D = { x: 0.5, y: 0.5 };
  const points: Point2D[] = [];

  for (let i = 0; i < iterations; i++) {
    const v = vertices[Math.floor(rand() * 3)];
    cur = { x: (cur.x + v.x) / 2, y: (cur.y + v.y) / 2 };
    points.push({ ...cur });
  }
  return points;
}
