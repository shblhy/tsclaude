export class KMP {
  private pattern: string;
  private lps: number[];

  constructor(pattern: string) {
    this.pattern = pattern;
    this.lps = this.computeLPS();
  }

  private computeLPS(): number[] {
    const m = this.pattern.length;
    const lps = Array(m).fill(0);
    let len = 0;
    let i = 1;

    while (i < m) {
      if (this.pattern[i] === this.pattern[len]) {
        len++;
        lps[i] = len;
        i++;
      } else {
        if (len !== 0) {
          len = lps[len - 1];
        } else {
          lps[i] = 0;
          i++;
        }
      }
    }

    return lps;
  }

  search(text: string): number[] {
    const positions: number[] = [];
    const n = text.length;
    const m = this.pattern.length;

    if (m === 0 || m > n) return positions;

    let i = 0;
    let j = 0;

    while (i < n) {
      if (this.pattern[j] === text[i]) {
        i++;
        j++;
      }

      if (j === m) {
        positions.push(i - j);
        j = this.lps[j - 1];
      } else if (i < n && this.pattern[j] !== text[i]) {
        if (j !== 0) {
          j = this.lps[j - 1];
        } else {
          i++;
        }
      }
    }

    return positions;
  }
}
