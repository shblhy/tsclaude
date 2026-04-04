/**
 * SqrtDecomposition - 平方根分解
 * - 将数组分成大小约 sqrt(n) 的块
 * - O(sqrt(n)) 区间查询，O(1) 单点更新
 */

export class SqrtDecomposition {
  private arr: number[];
  private blocks: number[];
  private blockSize: number;
  private n: number;

  constructor(arr: number[]) {
    this.n = arr.length;
    this.arr = [...arr];
    this.blockSize = Math.ceil(Math.sqrt(this.n));
    const numBlocks = Math.ceil(this.n / this.blockSize);
    this.blocks = new Array(numBlocks).fill(0);

    for (let i = 0; i < this.n; i++) {
      this.blocks[Math.floor(i / this.blockSize)] += arr[i];
    }
  }

  update(idx: number, value: number): void {
    const blockIdx = Math.floor(idx / this.blockSize);
    this.blocks[blockIdx] += value - this.arr[idx];
    this.arr[idx] = value;
  }

  query(l: number, r: number): number {
    let sum = 0;
    const startBlock = Math.floor(l / this.blockSize);
    const endBlock = Math.floor(r / this.blockSize);

    if (startBlock === endBlock) {
      for (let i = l; i <= r; i++) sum += this.arr[i];
      return sum;
    }

    // Left partial block
    const startBlockEnd = (startBlock + 1) * this.blockSize - 1;
    for (let i = l; i <= startBlockEnd; i++) sum += this.arr[i];

    // Full blocks in between
    for (let b = startBlock + 1; b < endBlock; b++) sum += this.blocks[b];

    // Right partial block
    const endBlockStart = endBlock * this.blockSize;
    for (let i = endBlockStart; i <= r; i++) sum += this.arr[i];

    return sum;
  }
}
