/**
 * HyperLogLog 基数估算算法
 * - 使用概率方法估算集合的唯一元素数量
 * - 空间复杂度 O(2^b)，典型误差 ~1.04/sqrt(2^b)
 */

export class HyperLogLog {
  private b: number;      // 桶位数
  private m: number;      // 桶数 = 2^b
  private registers: Uint8Array;
  private alpha: number;

  constructor(b: number) {
    this.b = b;
    this.m = 1 << b;
    this.registers = new Uint8Array(this.m);
    // alpha 修正因子
    this.alpha = this.m === 16 ? 0.673 :
      this.m === 32 ? 0.697 :
      this.m === 64 ? 0.709 :
      0.7213 / (1 + 1.079 / this.m);
  }

  private hash(s: string): number {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
  }

  private leadingZeros(x: number, bits: number): number {
    let count = 0;
    for (let i = bits - 1; i >= 0; i--) {
      if ((x >> i) & 1) break;
      count++;
    }
    return count;
  }

  add(item: string): void {
    const hash = this.hash(item);
    const idx = hash >>> (32 - this.b);
    const w = hash & ((1 << (32 - this.b)) - 1);
    const rho = this.leadingZeros(w, 32 - this.b) + 1;
    if (rho > this.registers[idx]) {
      this.registers[idx] = rho;
    }
  }

  estimate(): number {
    let z = 0;
    for (let i = 0; i < this.m; i++) {
      z += Math.pow(2, -this.registers[i]);
    }
    let est = this.alpha * this.m * this.m / z;

    // 小基数修正
    if (est <= 2.5 * this.m) {
      const zeros = this.registers.filter((v) => v === 0).length;
      if (zeros > 0) est = this.m * Math.log(this.m / zeros);
    }
    return Math.round(est);
  }

  merge(other: HyperLogLog): void {
    for (let i = 0; i < this.m; i++) {
      if (other.registers[i] > this.registers[i]) {
        this.registers[i] = other.registers[i];
      }
    }
  }
}
