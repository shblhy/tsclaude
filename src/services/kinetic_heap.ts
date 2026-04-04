// Kinetic Heap: maintains maximum of linear functions over time
// Each element has value a + b*t where t is the current time
// Supports findMax(t) in O(n) - simplified version without event-driven certificate system

interface KineticElement {
  id: number;
  a: number; // intercept
  b: number; // slope (rate of change)
}

export class KineticHeap {
  private elements: KineticElement[] = [];

  insert(id: number, a: number, b: number): void {
    this.elements.push({ id, a, b });
  }

  remove(id: number): boolean {
    const idx = this.elements.findIndex(e => e.id === id);
    if (idx === -1) return false;
    this.elements.splice(idx, 1);
    return true;
  }

  // Find maximum value at time t
  findMax(t: number): number {
    if (this.elements.length === 0) return -Infinity;
    let max = -Infinity;
    for (const e of this.elements) {
      const val = e.a + e.b * t;
      if (val > max) max = val;
    }
    return max;
  }

  // Find id of element with maximum value at time t
  findMaxId(t: number): number {
    if (this.elements.length === 0) return -1;
    let maxVal = -Infinity, maxId = -1;
    for (const e of this.elements) {
      const val = e.a + e.b * t;
      if (val > maxVal) { maxVal = val; maxId = e.id; }
    }
    return maxId;
  }

  size(): number {
    return this.elements.length;
  }
}
