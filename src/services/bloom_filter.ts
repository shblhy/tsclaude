/**
 * BloomFilter - 布隆过滤器
 *
 * 概率型数据结构，用于高效判断元素是否可能存在于集合中。
 * - 无假阴性：若元素已添加，mightContain 必定返回 true
 * - 允许假阳性：未添加的元素有一定概率返回 true
 */

export class BloomFilter {
  private bits: Uint8Array;
  private bitSize: number;
  private hashCount: number;
  private _size = 0;

  constructor(bitSize: number, hashCount: number) {
    this.bitSize = bitSize;
    this.hashCount = hashCount;
    this.bits = new Uint8Array(Math.ceil(bitSize / 8));
  }

  /** 添加元素 */
  add(item: string): void {
    for (const pos of this.positions(item)) {
      this.setBit(pos);
    }
    this._size++;
  }

  /** 检查元素是否可能存在（可能有假阳性，无假阴性） */
  mightContain(item: string): boolean {
    for (const pos of this.positions(item)) {
      if (!this.getBit(pos)) return false;
    }
    return true;
  }

  /** 返回已添加的元素数量 */
  size(): number {
    return this._size;
  }

  /** 清空过滤器 */
  clear(): void {
    this.bits.fill(0);
    this._size = 0;
  }

  /** 估算当前假阳性率 */
  estimatedFalsePositiveRate(): number {
    // (1 - e^(-k*n/m))^k
    const k = this.hashCount;
    const n = this._size;
    const m = this.bitSize;
    return Math.pow(1 - Math.exp((-k * n) / m), k);
  }

  /** 计算给定字符串的 hashCount 个 bit 位置 */
  private positions(item: string): number[] {
    const result: number[] = [];
    for (let i = 0; i < this.hashCount; i++) {
      result.push(this.hash(item, i) % this.bitSize);
    }
    return result;
  }

  /** 简单多项式哈希（seed 使每次哈希不同） */
  private hash(str: string, seed: number): number {
    let h = seed * 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (Math.imul(h, 0x01000193) >>> 0);
    }
    return h >>> 0;
  }

  private setBit(pos: number): void {
    const idx = Math.floor(pos / 8);
    const bit = pos % 8;
    this.bits[idx] |= 1 << bit;
  }

  private getBit(pos: number): boolean {
    const idx = Math.floor(pos / 8);
    const bit = pos % 8;
    return (this.bits[idx] & (1 << bit)) !== 0;
  }
}
