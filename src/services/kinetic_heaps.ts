// Kinetic Heap: maintains the maximum element among moving points.
// Each element has position p(t) = pos + vel * t (linear motion).
// Supports insert, deleteMax, and max(t) query.

export interface KineticElement<T> {
  id: T;
  pos: number; // initial position
  vel: number; // velocity
}

function evalAt<T>(e: KineticElement<T>, t: number): number {
  return e.pos + e.vel * t;
}

/**
 * Kinetic Max-Heap (simplified simulation).
 * Uses a sorted array approach: O(n log n) rebuild for max query.
 * For production use, a tournament tree with event scheduling is preferred.
 */
export class KineticHeap<T> {
  private elements: KineticElement<T>[] = [];

  insert(id: T, pos: number, vel: number): void {
    this.elements.push({ id, pos, vel });
  }

  /** Returns the element with the maximum value at time t */
  max(t: number): KineticElement<T> | null {
    if (this.elements.length === 0) return null;
    let best = this.elements[0];
    let bestVal = evalAt(best, t);
    for (let i = 1; i < this.elements.length; i++) {
      const v = evalAt(this.elements[i], t);
      if (v > bestVal) {
        bestVal = v;
        best = this.elements[i];
      }
    }
    return best;
  }

  /** Removes the current maximum element at time t */
  deleteMax(t: number): KineticElement<T> | null {
    if (this.elements.length === 0) return null;
    let bestIdx = 0;
    let bestVal = evalAt(this.elements[0], t);
    for (let i = 1; i < this.elements.length; i++) {
      const v = evalAt(this.elements[i], t);
      if (v > bestVal) {
        bestVal = v;
        bestIdx = i;
      }
    }
    const [removed] = this.elements.splice(bestIdx, 1);
    return removed;
  }

  /** Returns the next event time when the maximum changes (certificate failure) */
  nextEvent(t: number): number {
    const cur = this.max(t);
    if (!cur || this.elements.length < 2) return Infinity;
    const curVal = evalAt(cur, t);

    // Find next time when another element overtakes current max
    let nextT = Infinity;
    for (const e of this.elements) {
      if (e === cur) continue;
      const dVel = e.vel - cur.vel;
      if (dVel <= 0) continue; // never overtakes
      // e.pos + e.vel*t2 = cur.pos + cur.vel*t2  => (e.pos - cur.pos) / (cur.vel - e.vel) = t2
      const t2 = (cur.pos - e.pos) / dVel;
      if (t2 > t && t2 < nextT) nextT = t2;
    }
    return nextT;
  }

  size(): number {
    return this.elements.length;
  }
}
