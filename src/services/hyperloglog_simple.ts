// HyperLogLog simplified: probabilistic cardinality estimation
// Based on the HyperLogLog algorithm for counting distinct elements

export class HyperLogLogSimple {
  private readonly m: number; // number of registers (must be power of 2)
  private readonly b: number; // log2(m)
  private registers: Uint8Array;
  private readonly alphaMM: number;

  constructor(precision = 10) {
    // precision b: m = 2^b registers, error ~= 1.04/sqrt(m)
    this.b = Math.max(4, Math.min(precision, 16));
    this.m = 1 << this.b;
    this.registers = new Uint8Array(this.m);
    // Bias correction constant
    const alpha = this.m === 16 ? 0.673 :
                  this.m === 32 ? 0.697 :
                  this.m === 64 ? 0.709 :
                  0.7213 / (1 + 1.079 / this.m);
    this.alphaMM = alpha * this.m * this.m;
  }

  private hash(value: string): number {
    // MurmurHash-inspired 32-bit hash
    let h = 0x811c9dc5;
    for (let i = 0; i < value.length; i++) {
      h ^= value.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
  }

  /** Add an element */
  add(value: string | number): void {
    const hash = this.hash(String(value));
    // Use first b bits for register index
    const idx = hash >>> (32 - this.b);
    // Count leading zeros in remaining bits + 1
    const w = (hash << this.b) >>> 0;
    const rho = w === 0 ? 32 - this.b + 1 : Math.clz32(w) + 1;
    if (rho > this.registers[idx]) this.registers[idx] = rho;
  }

  /** Estimate distinct count */
  estimate(): number {
    let sum = 0;
    for (let i = 0; i < this.m; i++) {
      sum += Math.pow(2, -this.registers[i]);
    }
    let est = this.alphaMM / sum;

    // Small range correction
    if (est <= 2.5 * this.m) {
      const zeros = this.registers.filter(r => r === 0).length;
      if (zeros > 0) est = this.m * Math.log(this.m / zeros);
    }
    // Large range correction
    else if (est > (1 / 30) * Math.pow(2, 32)) {
      est = -Math.pow(2, 32) * Math.log(1 - est / Math.pow(2, 32));
    }

    return Math.round(est);
  }

  /** Merge another HLL into this one */
  merge(other: HyperLogLogSimple): void {
    if (other.m !== this.m) throw new Error('Incompatible HLL sizes');
    for (let i = 0; i < this.m; i++) {
      if (other.registers[i] > this.registers[i]) {
        this.registers[i] = other.registers[i];
      }
    }
  }

  /** Reset all registers */
  clear(): void { this.registers.fill(0); }

  /** Estimated error rate */
  get errorRate(): number { return 1.04 / Math.sqrt(this.m); }
}
