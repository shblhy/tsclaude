export class Bitset {
  private words: Uint32Array;
  private readonly size: number;

  constructor(size: number) {
    this.size = size;
    this.words = new Uint32Array(Math.ceil(size / 32));
  }

  set(index: number): void {
    this.words[index >> 5] |= 1 << (index & 31);
  }

  clear(index: number): void {
    this.words[index >> 5] &= ~(1 << (index & 31));
  }

  toggle(index: number): void {
    this.words[index >> 5] ^= 1 << (index & 31);
  }

  get(index: number): boolean {
    return (this.words[index >> 5] & (1 << (index & 31))) !== 0;
  }

  count(): number {
    let total = 0;
    for (const word of this.words) {
      let w = word;
      while (w) {
        w &= w - 1;
        total++;
      }
    }
    return total;
  }

  and(other: Bitset): Bitset {
    const result = new Bitset(this.size);
    for (let i = 0; i < this.words.length; i++) {
      result.words[i] = this.words[i] & (other.words[i] ?? 0);
    }
    return result;
  }

  or(other: Bitset): Bitset {
    const result = new Bitset(this.size);
    for (let i = 0; i < this.words.length; i++) {
      result.words[i] = this.words[i] | (other.words[i] ?? 0);
    }
    return result;
  }

  xor(other: Bitset): Bitset {
    const result = new Bitset(this.size);
    for (let i = 0; i < this.words.length; i++) {
      result.words[i] = this.words[i] ^ (other.words[i] ?? 0);
    }
    return result;
  }
}
