// Binary Trie: stores integers as binary strings
// Supports maximum/minimum XOR queries in O(bits) time

interface TrieNode {
  children: [TrieNode | null, TrieNode | null];
  count: number;
}

function createNode(): TrieNode {
  return { children: [null, null], count: 0 };
}

export class BinaryTrie {
  private root: TrieNode;
  private bits: number;
  private _size: number;

  constructor(bits: number = 32) {
    this.root = createNode();
    this.bits = bits;
    this._size = 0;
  }

  insert(num: number): void {
    let node = this.root;
    for (let i = this.bits - 1; i >= 0; i--) {
      const bit = (num >> i) & 1;
      if (!node.children[bit]) {
        node.children[bit] = createNode();
      }
      node = node.children[bit]!;
      node.count++;
    }
    this._size++;
  }

  contains(num: number): boolean {
    let node = this.root;
    for (let i = this.bits - 1; i >= 0; i--) {
      const bit = (num >> i) & 1;
      if (!node.children[bit]) return false;
      node = node.children[bit]!;
    }
    return node.count > 0;
  }

  maxXOR(num: number): number {
    let node = this.root;
    let result = 0;
    for (let i = this.bits - 1; i >= 0; i--) {
      const bit = (num >> i) & 1;
      const want = 1 - bit; // want opposite bit to maximize XOR
      if (node.children[want]) {
        result |= (1 << i);
        node = node.children[want]!;
      } else {
        node = node.children[bit]!;
      }
    }
    return result;
  }

  minXOR(num: number): number {
    let node = this.root;
    let result = 0;
    for (let i = this.bits - 1; i >= 0; i--) {
      const bit = (num >> i) & 1;
      const want = bit; // want same bit to minimize XOR
      if (node.children[want]) {
        node = node.children[want]!;
      } else {
        result |= (1 << i);
        node = node.children[1 - want]!;
      }
    }
    return result;
  }

  size(): number {
    return this._size;
  }
}
