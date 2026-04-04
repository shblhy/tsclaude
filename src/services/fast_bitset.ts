/**
 * FastBitset 高速位集合
 * - 使用32位整数数组存储
 * - O(1)位操作，O(n/32)集合运算
 */

export class FastBitset {
  private data: Uint32Array;
  private _size: number;

  constructor(size: number) {
    this._size = size;
    this.data = new Uint32Array(Math.ceil(size / 32));
  }

  set(i: number): void { this.data[i >>> 5] |= 1 << (i & 31); }
  clear(i: number): void { this.data[i >>> 5] &= ~(1 << (i & 31)); }
  get(i: number): boolean { return (this.data[i >>> 5] >>> (i & 31) & 1) === 1; }
  flip(i: number): void { this.data[i >>> 5] ^= 1 << (i & 31); }

  and(other: FastBitset): FastBitset {
    const result = new FastBitset(this._size);
    for (let i = 0; i < this.data.length; i++) result.data[i] = this.data[i] & other.data[i];
    return result;
  }

  or(other: FastBitset): FastBitset {
    const result = new FastBitset(this._size);
    for (let i = 0; i < this.data.length; i++) result.data[i] = this.data[i] | other.data[i];
    return result;
  }

  xor(other: FastBitset): FastBitset {
    const result = new FastBitset(this._size);
    for (let i = 0; i < this.data.length; i++) result.data[i] = this.data[i] ^ other.data[i];
    return result;
  }

  popcount(): number {
    let count = 0;
    for (const w of this.data) {
      let v = w;
      v = v - ((v >> 1) & 0x55555555);
      v = (v & 0x33333333) + ((v >> 2) & 0x33333333);
      count += ((v + (v >> 4) & 0xF0F0F0F) * 0x1010101) >>> 24;
    }
    return count;
  }

  get size(): number { return this._size; }
}
