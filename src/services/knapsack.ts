/**
 * Knapsack - 背包问题动态规划
 *
 * 实现经典的 0/1 背包问题和无限背包问题。
 * 给定容量限制，选择物品使总价值最大。
 */

export interface KnapsackItem {
  weight: number;
  value: number;
  name?: string;
}

export interface KnapsackResult {
  maxValue: number;
  selectedItems: number[]; // 选中的物品索引
}

/**
 * 0/1 背包问题（每个物品只能选一次）
 */
export function knapsack01(items: KnapsackItem[], capacity: number): KnapsackResult {
  const n = items.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(capacity + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    const { weight, value } = items[i - 1];
    for (let w = 0; w <= capacity; w++) {
      dp[i][w] = dp[i - 1][w];
      if (w >= weight && dp[i - 1][w - weight] + value > dp[i][w]) {
        dp[i][w] = dp[i - 1][w - weight] + value;
      }
    }
  }

  // 回溯找选中的物品
  const selected: number[] = [];
  let w = capacity;
  for (let i = n; i > 0; i--) {
    if (dp[i][w] !== dp[i - 1][w]) {
      selected.unshift(i - 1);
      w -= items[i - 1].weight;
    }
  }

  return { maxValue: dp[n][capacity], selectedItems: selected };
}

/**
 * 无限背包问题（每个物品可选无限次）
 */
export function knapsackUnbounded(items: KnapsackItem[], capacity: number): KnapsackResult {
  const dp: number[] = new Array(capacity + 1).fill(0);
  const last: number[] = new Array(capacity + 1).fill(-1);

  for (let w = 1; w <= capacity; w++) {
    for (let i = 0; i < items.length; i++) {
      const { weight, value } = items[i];
      if (w >= weight && dp[w - weight] + value > dp[w]) {
        dp[w] = dp[w - weight] + value;
        last[w] = i;
      }
    }
  }

  // 回溯
  const selected: number[] = [];
  let rem = capacity;
  while (rem > 0 && last[rem] !== -1) {
    const i = last[rem];
    selected.push(i);
    rem -= items[i].weight;
  }

  return { maxValue: dp[capacity], selectedItems: selected };
}
