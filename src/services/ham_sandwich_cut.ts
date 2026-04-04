// Ham-Sandwich Cut approximation for 2D point sets
// A ham-sandwich cut bisects both point sets simultaneously
// This implementation finds a line through the medians

interface Point { x: number; y: number; }
export interface Line { a: number; b: number; c: number; } // ax + by + c = 0

export function countSide(pts: Point[], line: Line): { above: number; below: number; on: number } {
  let above = 0, below = 0, on = 0;
  for (const p of pts) {
    const val = line.a * p.x + line.b * p.y + line.c;
    if (Math.abs(val) < 1e-9) on++;
    else if (val > 0) above++;
    else below++;
  }
  return { above, below, on };
}

function median(arr: number[]): number {
  const sorted = [...arr].sort((a, b) => a - b);
  const m = sorted.length;
  return m % 2 === 0 ? (sorted[m/2-1] + sorted[m/2]) / 2 : sorted[Math.floor(m/2)];
}

// Approximate ham-sandwich cut: find a line through medians
// Returns line ax + by + c = 0
export function hamSandwichCut2D(A: Point[], B: Point[]): Line {
  // Find medians of each set
  const mxA = median(A.map(p => p.x));
  const myA = median(A.map(p => p.y));
  const mxB = median(B.map(p => p.x));
  const myB = median(B.map(p => p.y));

  // Find line through (mxA, myA) and (mxB, myB)
  const dx = mxB - mxA;
  const dy = myB - myA;

  if (Math.abs(dx) < 1e-9 && Math.abs(dy) < 1e-9) {
    // Same median point: use horizontal line through median
    const midY = (myA + myB) / 2;
    return { a: 0, b: 1, c: -midY };
  }

  if (Math.abs(dx) < 1e-9) {
    // Vertical line
    return { a: 1, b: 0, c: -mxA };
  }

  // Line: (y - myA) = (dy/dx) * (x - mxA)
  // dy*x - dx*y + (dx*myA - dy*mxA) = 0
  const a = dy;
  const b = -dx;
  const c = dx * myA - dy * mxA;
  return { a, b, c };
}
