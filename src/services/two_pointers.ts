export function twoSum(sorted: number[], target: number): [number, number] | null {
  let l = 0, r = sorted.length - 1;
  while (l < r) {
    const sum = sorted[l] + sorted[r];
    if (sum === target) return [l, r];
    sum < target ? l++ : r--;
  }
  return null;
}

export function containerWithMostWater(height: number[]): number {
  let l = 0, r = height.length - 1, max = 0;
  while (l < r) {
    max = Math.max(max, Math.min(height[l], height[r]) * (r - l));
    height[l] < height[r] ? l++ : r--;
  }
  return max;
}
