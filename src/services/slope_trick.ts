// Slope Trick - efficient manipulation of piecewise linear convex functions
// Represents function f(x) by its slope change points using two priority queues
// Supports: add |x-a|, prefix min, suffix min, shift operations
// O(log n) per operation

// Max-heap using negation
class MaxHeap {
  private data: number[] = [];

  push(v: number): void {
    this.data.push(v);
    this.bubbleUp(this.data.length - 1);
  }

  pop(): number {
    const top = this.data[0];
    const last = this.data.pop()!;
    if (this.data.length > 0) { this.data[0] = last; this.siftDown(0); }
    return top;
  }

  top(): number { return this.data[0]; }
  size(): number { return this.data.length; }
  empty(): boolean { return this.data.length === 0; }

  private bubbleUp(i: number): void {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.data[p] >= this.data[i]) break;
      [this.data[p], this.data[i]] = [this.data[i], this.data[p]];
      i = p;
    }
  }

  private siftDown(i: number): void {
    const n = this.data.length;
    while (true) {
      let largest = i;
      const l = 2 * i + 1, r = 2 * i + 2;
      if (l < n && this.data[l] > this.data[largest]) largest = l;
      if (r < n && this.data[r] > this.data[largest]) largest = r;
      if (largest === i) break;
      [this.data[largest], this.data[i]] = [this.data[i], this.data[largest]];
      i = largest;
    }
  }
}

// Min-heap
class MinHeap {
  private data: number[] = [];

  push(v: number): void {
    this.data.push(v);
    this.bubbleUp(this.data.length - 1);
  }

  pop(): number {
    const top = this.data[0];
    const last = this.data.pop()!;
    if (this.data.length > 0) { this.data[0] = last; this.siftDown(0); }
    return top;
  }

  top(): number { return this.data[0]; }
  size(): number { return this.data.length; }
  empty(): boolean { return this.data.length === 0; }

  private bubbleUp(i: number): void {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.data[p] <= this.data[i]) break;
      [this.data[p], this.data[i]] = [this.data[i], this.data[p]];
      i = p;
    }
  }

  private siftDown(i: number): void {
    const n = this.data.length;
    while (true) {
      let smallest = i;
      const l = 2 * i + 1, r = 2 * i + 2;
      if (l < n && this.data[l] < this.data[smallest]) smallest = l;
      if (r < n && this.data[r] < this.data[smallest]) smallest = r;
      if (smallest === i) break;
      [this.data[smallest], this.data[i]] = [this.data[i], this.data[smallest]];
      i = smallest;
    }
  }
}

export class SlopeTrick {
  private L: MaxHeap;  // left part slope change points
  private R: MinHeap;  // right part slope change points
  private minVal: number;
  private lOffset: number;  // lazy shift for L
  private rOffset: number;  // lazy shift for R

  constructor() {
    this.L = new MaxHeap();
    this.R = new MinHeap();
    this.minVal = 0;
    this.lOffset = 0;
    this.rOffset = 0;
  }

  getMin(): number { return this.minVal; }

  // Add |x - a| to f(x)
  addAbsVal(a: number): void {
    // Push a to both sides, then fix invariant L.top <= R.top
    this.L.push(a - this.lOffset);
    this.R.push(a - this.rOffset);

    // Fix: if L.top > R.top, swap tops and update minVal
    const lTop = this.L.top() + this.lOffset;
    const rTop = this.R.top() + this.rOffset;
    if (lTop > rTop) {
      this.minVal += lTop - rTop;
      const lPop = this.L.pop() + this.lOffset;
      const rPop = this.R.pop() + this.rOffset;
      this.L.push(rPop - this.lOffset);
      this.R.push(lPop - this.rOffset);
    }
  }

  // Shift f(x) -> f(x - d): slides breakpoints by d
  shiftLeft(d: number): void {
    this.lOffset += d;
    this.rOffset += d;
  }

  // Prefix min: f(x) = min_{y <= x} f(y), removes right breakpoints
  prefixMin(): void {
    while (!this.R.empty()) this.R.pop();
  }

  // Suffix min: f(x) = min_{y >= x} f(y), removes left breakpoints
  suffixMin(): void {
    while (!this.L.empty()) this.L.pop();
  }

  // Slide left breakpoints by [0, a]: L breakpoints shift by at most a to the right
  slideLR(a: number): void {
    this.rOffset += a;
  }
}
