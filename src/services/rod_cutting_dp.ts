/**
 * Rod Cutting Dynamic Programming
 * Given a rod of length n and a price table, find the maximum revenue
 * from cutting the rod. Classic unbounded knapsack variant. O(n^2) time.
 */
export class RodCuttingDP {
  private prices: number[];

  constructor(prices: number[]) {
    // prices[i] = revenue for a piece of length i
    this.prices = prices;
  }

  /** Compute maximum revenue for rod of length n */
  maxRevenue(n: number): number {
    const dp = new Array<number>(n + 1).fill(0);
    for (let i = 1; i <= n; i++) {
      for (let cut = 1; cut <= i && cut < this.prices.length; cut++) {
        dp[i] = Math.max(dp[i], this.prices[cut] + dp[i - cut]);
      }
    }
    return dp[n];
  }

  /** Backtrack to find the actual cuts used */
  getCuts(n: number): number[] {
    const dp = new Array<number>(n + 1).fill(0);
    const choice = new Array<number>(n + 1).fill(0);
    for (let i = 1; i <= n; i++) {
      for (let cut = 1; cut <= i && cut < this.prices.length; cut++) {
        const val = this.prices[cut] + dp[i - cut];
        if (val > dp[i]) {
          dp[i] = val;
          choice[i] = cut;
        }
      }
    }
    const cuts: number[] = [];
    let remaining = n;
    while (remaining > 0) {
      cuts.push(choice[remaining]);
      remaining -= choice[remaining];
    }
    return cuts;
  }
}
