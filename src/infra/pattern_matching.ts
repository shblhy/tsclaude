export class PatternMatching {
  static kmpSearch(text: string, pattern: string): number[] {
    const lps = this.computeLPS(pattern);
    const result: number[] = [];
    let i = 0, j = 0;
    while (i < text.length) {
      if (text[i] === pattern[j]) {
        i++;
        j++;
      }
      if (j === pattern.length) {
        result.push(i - j);
        j = lps[j - 1];
      } else if (i < text.length && text[i] !== pattern[j]) {
        if (j !== 0) j = lps[j - 1];
        else i++;
      }
    }
    return result;
  }

  private static computeLPS(pattern: string): number[] {
    const lps = new Array(pattern.length).fill(0);
    let len = 0, i = 1;
    while (i < pattern.length) {
      if (pattern[i] === pattern[len]) {
        len++;
        lps[i] = len;
        i++;
      } else {
        if (len !== 0) len = lps[len - 1];
        else { lps[i] = 0; i++; }
      }
    }
    return lps;
  }

  static wildcardMatching(s: string, p: string): boolean {
    const dp: boolean[][] = Array.from({ length: s.length + 1 }, () => new Array(p.length + 1).fill(false));
    dp[0][0] = true;
    for (let j = 1; j <= p.length; j++) {
      if (p[j - 1] === '*') dp[0][j] = dp[0][j - 1];
    }
    for (let i = 1; i <= s.length; i++) {
      for (let j = 1; j <= p.length; j++) {
        if (p[j - 1] === '*') {
          dp[i][j] = dp[i - 1][j] || dp[i][j - 1];
        } else if (p[j - 1] === '?' || s[i - 1] === p[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1];
        }
      }
    }
    return dp[s.length][p.length];
  }
}
