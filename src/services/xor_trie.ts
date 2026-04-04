/**
 * XorTrie 异或字典树
 * - 存储整数，支持最大异或查询
 * - O(log V)插入和查询
 */

export class XorTrie {
  private children: Array<[number, number]> = [[-1, -1]];
  private BITS = 30;

  insert(num: number): void {
    let cur = 0;
    for (let i = this.BITS; i >= 0; i--) {
      const bit = (num >> i) & 1;
      if (this.children[cur][bit] === -1) {
        this.children.push([-1, -1]);
        this.children[cur][bit] = this.children.length - 1;
      }
      cur = this.children[cur][bit];
    }
  }

  // Find max XOR with num among inserted values
  maxXor(num: number): number {
    let cur = 0, result = 0;
    for (let i = this.BITS; i >= 0; i--) {
      const bit = (num >> i) & 1;
      const want = 1 - bit;
      if (this.children[cur][want] !== -1) {
        result |= (1 << i);
        cur = this.children[cur][want];
      } else if (this.children[cur][bit] !== -1) {
        cur = this.children[cur][bit];
      } else {
        break;
      }
    }
    return result;
  }

  get size(): number { return this.children.length - 1; }
}
