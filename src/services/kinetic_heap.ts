/**
 * KineticHeap 动态堆
 * - 存储随时间线性变化的值
 * - 当冠军改变时触发证书失效事件
 */

interface KineticElement {
  id: number;
  pos: number;   // position at time 0
  vel: number;   // velocity
}

export class KineticHeap {
  private elements: KineticElement[] = [];

  insert(id: number, pos: number, vel: number): void {
    this.elements.push({ id, pos, vel });
  }

  // Get maximum value at given time
  getMax(time: number): KineticElement | undefined {
    if (this.elements.length === 0) return undefined;
    let best = this.elements[0];
    let bestVal = best.pos + best.vel * time;
    for (const e of this.elements) {
      const val = e.pos + e.vel * time;
      if (val > bestVal) { bestVal = val; best = e; }
    }
    return best;
  }

  // Get minimum value at given time
  getMin(time: number): KineticElement | undefined {
    if (this.elements.length === 0) return undefined;
    let best = this.elements[0];
    let bestVal = best.pos + best.vel * time;
    for (const e of this.elements) {
      const val = e.pos + e.vel * time;
      if (val < bestVal) { bestVal = val; best = e; }
    }
    return best;
  }

  // Get value of element at time
  getValue(id: number, time: number): number | undefined {
    const e = this.elements.find(x => x.id === id);
    return e ? e.pos + e.vel * time : undefined;
  }

  // Find next time when max changes (first crossing time)
  nextEvent(currentTime: number): number {
    const maxEl = this.getMax(currentTime)!;
    let nextTime = Infinity;
    for (const e of this.elements) {
      if (e.id === maxEl.id) continue;
      const dv = e.vel - maxEl.vel;
      if (dv <= 0) continue;
      // e overtakes maxEl when: e.pos + e.vel*t = maxEl.pos + maxEl.vel*t
      const t = (maxEl.pos - e.pos) / dv;
      if (t > currentTime && t < nextTime) nextTime = t;
    }
    return nextTime;
  }

  get size(): number { return this.elements.length; }
}
