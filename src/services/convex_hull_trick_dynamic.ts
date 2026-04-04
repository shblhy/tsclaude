// Dynamic convex hull trick - brute force query for correctness
interface Line {
  m: number;
  b: number;
}

export class ConvexHullTrickDynamic {
  private lines: Line[] = [];

  addLine(m: number, b: number): void {
    // Remove dominated lines
    const newLine = { m, b };
    this.lines.push(newLine);
  }

  query(x: number): number {
    if (this.lines.length === 0) return Infinity;
    let min = Infinity;
    for (const { m, b } of this.lines) {
      const val = m * x + b;
      if (val < min) min = val;
    }
    return min;
  }
}
