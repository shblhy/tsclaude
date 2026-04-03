/**
 * BloomFilter - 布隆过滤器
 *
 * 概率性数据结构，用于快速判断元素是否"可能存在"（可能误报）
 * 或"绝对不存在"（不会漏报）。适合大规模去重场景。
 */

export class BloomFilter {
  private readonly bits: Uint8Array;
  private readonly size: number;
  private readonly hashCount: number;
  private itemCount: number = 0;

  constructor(size: number = 1024, hashCount: number = 3) {
    this.size = size;
    this.hashCount = hashCount;
    this.bits = new Uint8Array(Math.ceil(size / 8));
  }

  /** 添加元素 */
  add(item: string): void {
    for (const pos of this.getPositions(item)) {
      this.setBit(pos);
    }
    this.itemCount++;
  }

  /** 判断元素是否可能存在（true=可能存在，false=绝对不存在） */
  mightContain(item: string): boolean {
    return this.getPositions(item).every(pos => this.getBit(pos));
  }

  /** 获取已添加的元素数量（估算） */
  getItemCount(): number {
    return this.itemCount;
  }

  /** 获取当前填充率（0-1） */
  getFillRate(): number {
    let setBits = 0;
    for (let i = 0; i < this.bits.length; i++) {
      let b = this.bits[i];
      while (b) {
        setBits += b & 1;
        b >>= 1;
      }
    }
    return setBits / this.size;
  }

  /** 清空过滤器 */
  clear(): void {
    this.bits.fill(0);
    this.itemCount = 0;
  }

  private getPositions(item: string): number[] {
    const positions: number[] = [];
    let h1 = this.hash1(item);
    let h2 = this.hash2(item);
    for (let i = 0; i < this.hashCount; i++) {
      positions.push(((h1 + i * h2) >>> 0) % this.size);
    }
    return positions;
  }

  private hash1(s: string): number {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
  }

  private hash2(s: string): number {
    let h = 5381;
    for (let i = 0; i < s.length; i++) {
      h = Math.imul(h, 33) ^ s.charCodeAt(i);
    }
    return (h >>> 0) || 1;
  }

  private setBit(pos: number): void {
    this.bits[Math.floor(pos / 8)] |= 1 << (pos % 8);
  }

  private getBit(pos: number): boolean {
    return (this.bits[Math.floor(pos / 8)] & (1 << (pos % 8))) !== 0;
  }
}
