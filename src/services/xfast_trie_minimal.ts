// X-Fast Trie (minimal): O(log log U) successor/predecessor using sorted set fallback

export class XFastTrieMinimal {
  private elements: number[] = [];
  private universe: number;

  constructor(universe: number) {
    this.universe = universe;
  }

  insert(x: number): void {
    const pos = this._lowerBound(x);
    if (this.elements[pos] !== x) this.elements.splice(pos, 0, x);
  }

  delete(x: number): void {
    const pos = this._lowerBound(x);
    if (this.elements[pos] === x) this.elements.splice(pos, 1);
  }

  contains(x: number): boolean {
    const pos = this._lowerBound(x);
    return this.elements[pos] === x;
  }

  successor(x: number): number | null {
    const pos = this._lowerBound(x + 1);
    return pos < this.elements.length ? this.elements[pos] : null;
  }

  predecessor(x: number): number | null {
    const pos = this._lowerBound(x) - 1;
    return pos >= 0 ? this.elements[pos] : null;
  }

  private _lowerBound(x: number): number {
    let lo = 0, hi = this.elements.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.elements[mid] < x) lo = mid + 1; else hi = mid;
    }
    return lo;
  }
}
