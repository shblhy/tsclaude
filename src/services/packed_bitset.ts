/**
 * PackedBitset 紧凑位集合
 * - 使用BigInt存储任意大小位集
 * - 支持集合运算和位操作
 */

export class PackedBitset {
  private data: bigint;
  private _size: number;

  constructor(size: number, initial: bigint = 0n) {
    this._size = size;
    this.data = initial & ((1n << BigInt(size)) - 1n);
  }

  set(i: number): void { this.data |= 1n << BigInt(i); }
  clear(i: number): void { this.data &= ~(1n << BigInt(i)); }
  get(i: number): boolean { return Boolean((this.data >> BigInt(i)) & 1n); }
  flip(i: number): void { this.data ^= 1n << BigInt(i); }

  and(other: PackedBitset): PackedBitset { return new PackedBitset(this._size, this.data & other.data); }
  or(other: PackedBitset): PackedBitset { return new PackedBitset(this._size, this.data | other.data); }
  xor(other: PackedBitset): PackedBitset { return new PackedBitset(this._size, this.data ^ other.data); }
  not(): PackedBitset { return new PackedBitset(this._size, ~this.data & ((1n << BigInt(this._size)) - 1n)); }

  popcount(): number {
    let v = this.data, count = 0;
    while (v > 0n) { v &= v - 1n; count++; }
    return count;
  }

  shiftLeft(k: number): PackedBitset {
    return new PackedBitset(this._size, (this.data << BigInt(k)) & ((1n << BigInt(this._size)) - 1n));
  }

  shiftRight(k: number): PackedBitset {
    return new PackedBitset(this._size, this.data >> BigInt(k));
  }

  get size(): number { return this._size; }
  toNumber(): bigint { return this.data; }
}
