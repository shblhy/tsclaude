/**
 * MinMaxHeap: double-ended priority queue supporting O(1) findMin/findMax
 * and O(log n) extractMin/extractMax/insert.
 * Uses the Atkinson et al. min-max heap structure.
 */
export class MinMaxHeap<T> {
  private data: T[] = [];

  constructor(private readonly compare: (a: T, b: T) => number = (a: any, b: any) => {
    if (a < b) return -1;
    if (a > b) return 1;
    return 0;
  }) {}

  private level(i: number): number {
    return Math.floor(Math.log2(i + 1));
  }

  private isMinLevel(i: number): boolean {
    return this.level(i) % 2 === 0;
  }

  private parent(i: number): number {
    return Math.floor((i - 1) / 2);
  }

  private hasParent(i: number): boolean {
    return i > 0;
  }

  private grandparent(i: number): number {
    return this.parent(this.parent(i));
  }

  private hasGrandparent(i: number): boolean {
    return i >= 3;
  }

  private children(i: number): number[] {
    const c: number[] = [];
    const n = this.data.length;
    if (2 * i + 1 < n) c.push(2 * i + 1);
    if (2 * i + 2 < n) c.push(2 * i + 2);
    return c;
  }

  private descendants(i: number): number[] {
    const result: number[] = [];
    const kids = this.children(i);
    for (const k of kids) {
      result.push(k);
      result.push(...this.children(k));
    }
    return result;
  }

  private swap(i: number, j: number): void {
    [this.data[i], this.data[j]] = [this.data[j], this.data[i]];
  }

  private pushUpMin(i: number): void {
    if (this.hasGrandparent(i)) {
      const gp = this.grandparent(i);
      if (this.compare(this.data[i], this.data[gp]) < 0) {
        this.swap(i, gp);
        this.pushUpMin(gp);
      }
    }
  }

  private pushUpMax(i: number): void {
    if (this.hasGrandparent(i)) {
      const gp = this.grandparent(i);
      if (this.compare(this.data[i], this.data[gp]) > 0) {
        this.swap(i, gp);
        this.pushUpMax(gp);
      }
    }
  }

  private pushUp(i: number): void {
    if (i === 0) return;
    const p = this.parent(i);
    if (this.isMinLevel(i)) {
      if (this.compare(this.data[i], this.data[p]) > 0) {
        this.swap(i, p);
        this.pushUpMax(p);
      } else {
        this.pushUpMin(i);
      }
    } else {
      if (this.compare(this.data[i], this.data[p]) < 0) {
        this.swap(i, p);
        this.pushUpMin(p);
      } else {
        this.pushUpMax(i);
      }
    }
  }

  private pushDownMin(i: number): void {
    const desc = this.descendants(i);
    if (desc.length === 0) return;
    let m = desc[0];
    for (const d of desc) {
      if (this.compare(this.data[d], this.data[m]) < 0) m = d;
    }
    if (this.compare(this.data[m], this.data[i]) < 0) {
      this.swap(m, i);
      const pm = this.parent(m);
      if (pm !== i && this.compare(this.data[m], this.data[pm]) > 0) {
        this.swap(m, pm);
      }
      this.pushDownMin(m);
    }
  }

  private pushDownMax(i: number): void {
    const desc = this.descendants(i);
    if (desc.length === 0) return;
    let m = desc[0];
    for (const d of desc) {
      if (this.compare(this.data[d], this.data[m]) > 0) m = d;
    }
    if (this.compare(this.data[m], this.data[i]) > 0) {
      this.swap(m, i);
      const pm = this.parent(m);
      if (pm !== i && this.compare(this.data[m], this.data[pm]) < 0) {
        this.swap(m, pm);
      }
      this.pushDownMax(m);
    }
  }

  private pushDown(i: number): void {
    if (this.isMinLevel(i)) {
      this.pushDownMin(i);
    } else {
      this.pushDownMax(i);
    }
  }

  insert(value: T): void {
    this.data.push(value);
    this.pushUp(this.data.length - 1);
  }

  findMin(): T | undefined {
    return this.data[0];
  }

  findMax(): T | undefined {
    const n = this.data.length;
    if (n === 0) return undefined;
    if (n === 1) return this.data[0];
    if (n === 2) return this.data[1];
    return this.compare(this.data[1], this.data[2]) >= 0 ? this.data[1] : this.data[2];
  }

  extractMin(): T | undefined {
    if (this.data.length === 0) return undefined;
    const min = this.data[0];
    const last = this.data.pop()!;
    if (this.data.length > 0) {
      this.data[0] = last;
      this.pushDown(0);
    }
    return min;
  }

  extractMax(): T | undefined {
    const n = this.data.length;
    if (n === 0) return undefined;
    if (n === 1) return this.data.pop();
    let maxIdx = 1;
    if (n > 2 && this.compare(this.data[2], this.data[1]) > 0) maxIdx = 2;
    const max = this.data[maxIdx];
    const last = this.data.pop()!;
    if (maxIdx < this.data.length) {
      this.data[maxIdx] = last;
      this.pushDown(maxIdx);
    }
    return max;
  }

  size(): number {
    return this.data.length;
  }
}
