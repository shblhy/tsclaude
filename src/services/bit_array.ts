/**
 * BitArray - 位数组
 *
 * 紧凑的位操作数组，每个元素只占 1 bit（使用 Uint32Array 存储）。
 * 比 boolean[] 节省约 32x 内存，适合大规模标志位存储。
 */

export class BitArray {
  private data: Uint32Array;
  private readonly _length: number;

  constructor(length: number) {
    this._length = length;
    this.data = new Uint32Array(Math.ceil(length / 32));
  }

  /** 设置位 */
  set(index: number, value: boolean = true): void {
    this.checkBounds(index);
    if (value) {
      this.data[Math.floor(index / 32)] |= 1 << (index % 32);
    } else {
      this.data[Math.floor(index / 32)] &= ~(1 << (index % 32));
    }
  }

  /** 获取位值 */
  get(index: number): boolean {
    this.checkBounds(index);
    return (this.data[Math.floor(index / 32)] & (1 << (index % 32))) !== 0;
  }

  /** 翻转位 */
  toggle(index: number): void {
    this.checkBounds(index);
    this.data[Math.floor(index / 32)] ^= 1 << (index % 32);
  }

  /** 获取已设置（为 1）的位数量 */
  popcount(): number {
    let count = 0;
    for (const word of this.data) {
      let n = word;
      while (n) {
        count += n & 1;
        n >>>= 1;
      }
    }
    return count;
  }

  /** 按位与 */
  and(other: BitArray): BitArray {
    this.checkLength(other);
    const result = new BitArray(this._length);
    for (let i = 0; i < this.data.length; i++) {
      result.data[i] = this.data[i] & other.data[i];
    }
    return result;
  }

  /** 按位或 */
  or(other: BitArray): BitArray {
    this.checkLength(other);
    const result = new BitArray(this._length);
    for (let i = 0; i < this.data.length; i++) {
      result.data[i] = this.data[i] | other.data[i];
    }
    return result;
  }

  /** 按位异或 */
  xor(other: BitArray): BitArray {
    this.checkLength(other);
    const result = new BitArray(this._length);
    for (let i = 0; i < this.data.length; i++) {
      result.data[i] = this.data[i] ^ other.data[i];
    }
    return result;
  }

  /** 清空所有位 */
  clear(): void {
    this.data.fill(0);
  }

  /** 获取数组逻辑长度 */
  get length(): number {
    return this._length;
  }

  private checkBounds(index: number): void {
    if (index < 0 || index >= this._length) {
      throw new RangeError(`Index ${index} out of bounds [0, ${this._length})`);
    }
  }

  private checkLength(other: BitArray): void {
    if (other._length !== this._length) {
      throw new Error('BitArray lengths must match');
    }
  }
}
