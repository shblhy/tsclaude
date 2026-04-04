// Kinetic Tournament: maintains the minimum over elements with linear motion
// Each element has position pos(t) = pos + vel * t
// Query: find minimum value at a given time t

export interface KineticElement {
  id: number;
  pos: number;
  vel: number;
}

export class KineticTournament {
  private elements: KineticElement[];

  constructor(elements: KineticElement[]) {
    if (elements.length === 0) throw new Error('Elements cannot be empty');
    this.elements = elements.slice();
  }

  /** Get value of element i at time t */
  private valueAt(i: number, t: number): number {
    return this.elements[i].pos + this.elements[i].vel * t;
  }

  /** Get the minimum value at time t */
  getMin(t: number): number {
    let min = this.valueAt(0, t);
    for (let i = 1; i < this.elements.length; i++) {
      const v = this.valueAt(i, t);
      if (v < min) min = v;
    }
    return min;
  }

  /** Get the id of the element with minimum value at time t */
  getMinId(t: number): number {
    let minIdx = 0;
    let minVal = this.valueAt(0, t);
    for (let i = 1; i < this.elements.length; i++) {
      const v = this.valueAt(i, t);
      if (v < minVal) {
        minVal = v;
        minIdx = i;
      }
    }
    return this.elements[minIdx].id;
  }

  /** Find the next event time when the current minimum changes (crossing point) */
  nextEventTime(currentTime: number): number | null {
    const minId = this.getMinId(currentTime);
    const minEl = this.elements.find(e => e.id === minId)!;
    let earliest: number | null = null;

    for (const el of this.elements) {
      if (el.id === minId) continue;
      // solve: minEl.pos + minEl.vel*t = el.pos + el.vel*t
      // (minEl.vel - el.vel)*t = el.pos - minEl.pos
      const dv = minEl.vel - el.vel;
      if (dv === 0) continue;
      const crossTime = (el.pos - minEl.pos) / dv;
      if (crossTime > currentTime) {
        if (earliest === null || crossTime < earliest) {
          earliest = crossTime;
        }
      }
    }
    return earliest;
  }

  size(): number {
    return this.elements.length;
  }
}
