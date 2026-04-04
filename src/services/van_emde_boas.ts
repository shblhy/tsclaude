/**
 * VanEmdeBoasTree - van Emde Boas 树（简化版）
 *
 * 整数集合的动态有序集合：
 * - 基于位图实现的简化版（演示接口）
 * - 支持 insert/delete/member/min/max/successor
 * - 完整 vEB 树可实现 O(log log U) 操作
 */

export class VanEmdeBoasTree {
  private readonly universe: number;
  private readonly bits: Uint8Array;

  constructor(universe: number) {
    this.universe = universe;
    this.bits = new Uint8Array(Math.ceil(universe / 8));
  }

  insert(x: number): void {
    if (x < 0 || x >= this.universe) throw new RangeError(`${x} out of range`);
    this.bits[x >> 3] |= 1 << (x & 7);
  }

  delete(x: number): void {
    if (x < 0 || x >= this.universe) throw new RangeError(`${x} out of range`);
    this.bits[x >> 3] &= ~(1 << (x & 7));
  }

  member(x: number): boolean {
    if (x < 0 || x >= this.universe) return false;
    return (this.bits[x >> 3] & (1 << (x & 7))) !== 0;
  }

  minimum(): number | null {
    for (let i = 0; i < this.universe; i++) {
      if (this.member(i)) return i;
    }
    return null;
  }

  maximum(): number | null {
    for (let i = this.universe - 1; i >= 0; i--) {
      if (this.member(i)) return i;
    }
    return null;
  }

  successor(x: number): number | null {
    for (let i = x + 1; i < this.universe; i++) {
      if (this.member(i)) return i;
    }
    return null;
  }
}
