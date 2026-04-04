type Mode = "sum" | "min" | "max";

export class SqrtDecomposition {
  private arr: number[];
  private blocks: number[];
  private blockSize: number;
  private mode: Mode;

  constructor(arr: number[], mode: Mode = "sum") {
    this.arr = [...arr];
    this.mode = mode;
    this.blockSize = Math.max(1, Math.floor(Math.sqrt(arr.length)));
    const numBlocks = Math.ceil(arr.length / this.blockSize);
    this.blocks = new Array(numBlocks).fill(this.identity());
    for (let i = 0; i < arr.length; i++) {
      const b = Math.floor(i / this.blockSize);
      this.blocks[b] = this.combine(this.blocks[b], arr[i]);
    }
  }

  private identity(): number {
    if (this.mode === "sum") return 0;
    if (this.mode === "min") return Infinity;
    return -Infinity;
  }

  private combine(a: number, b: number): number {
    if (this.mode === "sum") return a + b;
    if (this.mode === "min") return Math.min(a, b);
    return Math.max(a, b);
  }

  update(idx: number, val: number): void {
    this.arr[idx] = val;
    const b = Math.floor(idx / this.blockSize);
    const start = b * this.blockSize;
    const end = Math.min(start + this.blockSize, this.arr.length);
    this.blocks[b] = this.identity();
    for (let i = start; i < end; i++) {
      this.blocks[b] = this.combine(this.blocks[b], this.arr[i]);
    }
  }

  query(l: number, r: number): number {
    let result = this.identity();
    const lb = Math.floor(l / this.blockSize);
    const rb = Math.floor(r / this.blockSize);
    if (lb === rb) {
      for (let i = l; i <= r; i++) result = this.combine(result, this.arr[i]);
      return result;
    }
    for (let i = l; i < (lb + 1) * this.blockSize; i++) {
      result = this.combine(result, this.arr[i]);
    }
    for (let b = lb + 1; b < rb; b++) {
      result = this.combine(result, this.blocks[b]);
    }
    for (let i = rb * this.blockSize; i <= r; i++) {
      result = this.combine(result, this.arr[i]);
    }
    return result;
  }
}
