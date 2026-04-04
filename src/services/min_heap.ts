export class MinHeap<T> {
  private data: T[] = [];
  private compare: (a: T, b: T) => number;

  constructor(compare?: (a: T, b: T) => number) {
    this.compare = compare || ((a, b) => a < b ? -1 : a > b ? 1 : 0);
  }

  push(val: T): void {
    this.data.push(val);
    let i = this.data.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.compare(this.data[i], this.data[p]) < 0) {
        [this.data[i], this.data[p]] = [this.data[p], this.data[i]]; i = p;
      } else break;
    }
  }

  pop(): T | undefined {
    if (!this.data.length) return undefined;
    const top = this.data[0];
    const last = this.data.pop()!;
    if (this.data.length) {
      this.data[0] = last;
      let i = 0;
      while (true) {
        let min = i;
        const l = 2*i+1, r = 2*i+2;
        if (l < this.data.length && this.compare(this.data[l], this.data[min]) < 0) min = l;
        if (r < this.data.length && this.compare(this.data[r], this.data[min]) < 0) min = r;
        if (min === i) break;
        [this.data[i], this.data[min]] = [this.data[min], this.data[i]]; i = min;
      }
    }
    return top;
  }

  peek(): T | undefined { return this.data[0]; }
  get size(): number { return this.data.length; }
}
