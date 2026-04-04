// Fractional Knapsack: greedy by value/weight ratio; O(n log n)

interface Item { weight: number; value: number; }
interface FKResult { totalValue: number; fractions: number[]; }

export function fractionalKnapsack(items: Item[], capacity: number): FKResult {
  if (items.length === 0 || capacity <= 0) {
    return { totalValue: 0, fractions: new Array(items.length).fill(0) };
  }

  const indexed = items.map((item, i) => ({ ...item, i, ratio: item.value / item.weight }));
  indexed.sort((a, b) => b.ratio - a.ratio);

  const fractions = new Array(items.length).fill(0);
  let remaining = capacity;
  let totalValue = 0;

  for (const item of indexed) {
    if (remaining <= 0) break;
    const take = Math.min(item.weight, remaining);
    fractions[item.i] = take / item.weight;
    totalValue += take * item.ratio;
    remaining -= take;
  }

  return { totalValue, fractions };
}
