export class RabinKarp {
  private pattern: string;
  private patternHash: number;
  private base = 256;
  private prime = 101;

  constructor(pattern: string) {
    this.pattern = pattern;
    this.patternHash = this.hash(pattern);
  }

  private hash(str: string): number {
    let h = 0;
    for (let i = 0; i < str.length; i++) {
      h = (h * this.base + str.charCodeAt(i)) % this.prime;
    }
    return h;
  }

  search(text: string): number[] {
    const positions: number[] = [];
    const m = this.pattern.length;
    const n = text.length;

    if (m > n) return positions;

    let textHash = this.hash(text.substring(0, m));
    let h = 1;

    for (let i = 0; i < m - 1; i++) {
      h = (h * this.base) % this.prime;
    }

    for (let i = 0; i <= n - m; i++) {
      if (this.patternHash === textHash) {
        if (text.substring(i, i + m) === this.pattern) {
          positions.push(i);
        }
      }

      if (i < n - m) {
        textHash = (this.base * (textHash - text.charCodeAt(i) * h) + text.charCodeAt(i + m)) % this.prime;
        if (textHash < 0) {
          textHash += this.prime;
        }
      }
    }

    return positions;
  }
}
