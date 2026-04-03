export class BitManipulation {
  static setBit(num: number, pos: number): number {
    return num | (1 << pos);
  }

  static clearBit(num: number, pos: number): number {
    return num & ~(1 << pos);
  }

  static toggleBit(num: number, pos: number): number {
    return num ^ (1 << pos);
  }

  static getBit(num: number, pos: number): number {
    return (num >> pos) & 1;
  }

  static countSetBits(num: number): number {
    let count = 0;
    while (num) {
      count += num & 1;
      num >>= 1;
    }
    return count;
  }

  static isPowerOfTwo(num: number): boolean {
    return num > 0 && (num & (num - 1)) === 0;
  }
}
