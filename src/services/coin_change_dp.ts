export class CoinChangeDP {
  private coins: number[];

  constructor(coins: number[]) {
    this.coins = coins;
  }

  minCoins(amount: number): number {
    const dp = new Array(amount + 1).fill(Infinity);
    dp[0] = 0;
    for (let i = 1; i <= amount; i++) {
      for (const c of this.coins) {
        if (c <= i && dp[i - c] + 1 < dp[i]) {
          dp[i] = dp[i - c] + 1;
        }
      }
    }
    return dp[amount] === Infinity ? -1 : dp[amount];
  }

  countWays(amount: number): number {
    const dp = new Array(amount + 1).fill(0);
    dp[0] = 1;
    for (const c of this.coins) {
      for (let i = c; i <= amount; i++) {
        dp[i] += dp[i - c];
      }
    }
    return dp[amount];
  }

  findCoins(amount: number): number[] | null {
    const dp = new Array(amount + 1).fill(Infinity);
    const parent = new Array(amount + 1).fill(-1);
    dp[0] = 0;
    for (let i = 1; i <= amount; i++) {
      for (const c of this.coins) {
        if (c <= i && dp[i - c] + 1 < dp[i]) {
          dp[i] = dp[i - c] + 1;
          parent[i] = c;
        }
      }
    }
    if (dp[amount] === Infinity) return null;
    const result: number[] = [];
    let cur = amount;
    while (cur > 0) {
      result.push(parent[cur]);
      cur -= parent[cur];
    }
    return result;
  }
}
