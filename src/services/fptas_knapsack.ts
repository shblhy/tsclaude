// FPTAS for 0/1 Knapsack: scale down values to get polynomial-time (1-epsilon)-approximation

interface Item {
  weight: number;
  value: number;
}

export function exactKnapsack(items: Item[], capacity: number): number {
  const n = items.length;
  // dp[w] = max value with weight <= w
  const dp = new Array(capacity + 1).fill(0);
  for (const item of items) {
    for (let w = capacity; w >= item.weight; w--) {
      dp[w] = Math.max(dp[w], dp[w - item.weight] + item.value);
    }
  }
  return dp[capacity];
}

export function fptasKnapsack(
  items: Item[],
  capacity: number,
  epsilon: number
): number {
  if (items.length === 0 || capacity === 0) return 0;
  const n = items.length;
  const maxVal = Math.max(...items.map(i => i.value));
  // Scale factor K = epsilon * maxVal / n
  const K = (epsilon * maxVal) / n;
  // Scale down values
  const scaled = items.map(item => ({
    weight: item.weight,
    value: Math.floor(item.value / K),
  }));
  const maxScaledVal = Math.max(...scaled.map(i => i.value));
  const totalScaled = scaled.reduce((s, i) => s + i.value, 0);

  // DP on scaled values: dp[v] = min weight to achieve value v
  const dp = new Array(totalScaled + 1).fill(Infinity);
  dp[0] = 0;
  for (const item of scaled) {
    for (let v = totalScaled; v >= item.value; v--) {
      if (dp[v - item.value] + item.weight <= capacity) {
        dp[v] = Math.min(dp[v], dp[v - item.value] + item.weight);
      }
    }
  }
  // Find max value achievable within capacity
  let bestScaled = 0;
  for (let v = totalScaled; v >= 0; v--) {
    if (dp[v] <= capacity) {
      bestScaled = v;
      break;
    }
  }
  // Return approximate original value
  return Math.floor(bestScaled * K);
}
