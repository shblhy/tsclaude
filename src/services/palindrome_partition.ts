export class PalindromePartition {
  private isPalin(s: string, i: number, j: number): boolean {
    while (i < j) {
      if (s[i] !== s[j]) return false;
      i++; j--;
    }
    return true;
  }

  minCuts(s: string): number {
    const n = s.length;
    if (n <= 1) return 0;
    const dp = new Array(n).fill(0).map((_, i) => i);
    for (let i = 1; i < n; i++) {
      if (this.isPalin(s, 0, i)) { dp[i] = 0; continue; }
      for (let j = 1; j <= i; j++) {
        if (this.isPalin(s, j, i)) {
          dp[i] = Math.min(dp[i], dp[j - 1] + 1);
        }
      }
    }
    return dp[n - 1];
  }

  allPartitions(s: string): string[][] {
    const result: string[][] = [];
    const dfs = (start: number, current: string[]) => {
      if (start === s.length) {
        result.push([...current]);
        return;
      }
      for (let end = start + 1; end <= s.length; end++) {
        const sub = s.slice(start, end);
        if (this.isPalin(sub, 0, sub.length - 1)) {
          current.push(sub);
          dfs(end, current);
          current.pop();
        }
      }
    };
    dfs(0, []);
    return result;
  }
}
