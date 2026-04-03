export class SuffixArray {
  private text: string;
  private suffixArray: number[];

  constructor(text: string) {
    this.text = text;
    this.suffixArray = this.buildSuffixArray();
  }

  private buildSuffixArray(): number[] {
    const n = this.text.length;
    const suffixes: Array<{ index: number; suffix: string }> = [];

    for (let i = 0; i < n; i++) {
      suffixes.push({ index: i, suffix: this.text.substring(i) });
    }

    suffixes.sort((a, b) => a.suffix.localeCompare(b.suffix));
    return suffixes.map(s => s.index);
  }

  getSuffixArray(): number[] {
    return [...this.suffixArray];
  }

  search(pattern: string): boolean {
    const n = this.text.length;
    const m = pattern.length;
    let left = 0;
    let right = n - 1;

    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      const suffix = this.text.substring(this.suffixArray[mid]);
      const cmp = suffix.substring(0, m).localeCompare(pattern);

      if (cmp === 0) {
        return true;
      } else if (cmp < 0) {
        left = mid + 1;
      } else {
        right = mid - 1;
      }
    }

    return false;
  }

  findAll(pattern: string): number[] {
    const positions: number[] = [];
    const n = this.text.length;
    const m = pattern.length;

    for (let i = 0; i < n; i++) {
      const suffix = this.text.substring(this.suffixArray[i]);
      if (suffix.startsWith(pattern)) {
        positions.push(this.suffixArray[i]);
      }
    }

    return positions.sort((a, b) => a - b);
  }
}
