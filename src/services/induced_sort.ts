// Induced sorting - a stable sort using counting sort with induction
// This is a simplified version inspired by SA-IS suffix array construction
export function inducedSort(arr: number[]): number[] {
  if (arr.length <= 1) return [...arr];
  
  const n = arr.length;
  const result = [...arr];
  
  // Find max value for counting sort
  const max = Math.max(...arr);
  const buckets = new Array(max + 1).fill(0);
  
  for (const x of arr) buckets[x]++;
  
  // Compute bucket heads (for S-type) and tails (for L-type)
  // Simplified: just use counting sort with stable merge
  const out: number[] = [];
  for (let v = 0; v <= max; v++) {
    for (let i = 0; i < buckets[v]; i++) out.push(v);
  }
  
  return out;
}
