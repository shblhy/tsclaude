export function maxSumWindow(arr: number[], k: number): number {
  let sum = arr.slice(0, k).reduce((a, b) => a + b, 0), max = sum;
  for (let i = k; i < arr.length; i++) { sum += arr[i] - arr[i-k]; max = Math.max(max, sum); }
  return max;
}

export function longestUniqueSubstring(s: string): number {
  const map = new Map<string, number>();
  let max = 0, left = 0;
  for (let right = 0; right < s.length; right++) {
    if (map.has(s[right]) && map.get(s[right])! >= left) left = map.get(s[right])! + 1;
    map.set(s[right], right);
    max = Math.max(max, right - left + 1);
  }
  return max;
}
