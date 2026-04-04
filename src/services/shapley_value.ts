/**
 * Shapley Value for cooperative games.
 * Exact computation O(n! * 2^n) for small n via subset enumeration.
 * Monte Carlo approximation for larger n.
 */

type CharacteristicFunction = (coalition: number[]) => number;

/**
 * Exact Shapley value via subset enumeration.
 * Works well for n <= 20.
 */
export function computeShapley(n: number, v: CharacteristicFunction): number[] {
  const shapley = Array(n).fill(0);
  
  // Precompute v for all subsets using bitmask
  const vCache = new Map<number, number>();
  for (let mask = 0; mask < (1 << n); mask++) {
    const coalition: number[] = [];
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) coalition.push(i);
    }
    vCache.set(mask, v(coalition));
  }

  // Shapley formula: phi_i = sum over S not containing i:
  //   (|S|! * (n-|S|-1)! / n!) * (v(S+i) - v(S))
  const factorials = computeFactorials(n);
  
  for (let i = 0; i < n; i++) {
    let phi = 0;
    const iBit = 1 << i;
    
    // Iterate over all subsets NOT containing i
    for (let mask = 0; mask < (1 << n); mask++) {
      if (mask & iBit) continue; // skip if i in S
      const s = popcount(mask);
      const weight = factorials[s] * factorials[n - s - 1] / factorials[n];
      phi += weight * (vCache.get(mask | iBit)! - vCache.get(mask)!);
    }
    shapley[i] = phi;
  }
  
  return shapley;
}

function popcount(x: number): number {
  let count = 0;
  while (x) { count += x & 1; x >>= 1; }
  return count;
}

function computeFactorials(n: number): number[] {
  const f = [1];
  for (let i = 1; i <= n; i++) f.push(f[i - 1] * i);
  return f;
}

/**
 * Monte Carlo Shapley approximation via random permutation sampling.
 * For each sampled permutation, each player's marginal contribution = Shapley approx.
 */
export function computeShapleyMC(
  n: number,
  v: CharacteristicFunction,
  samples: number = 1000
): number[] {
  const contributions = Array(n).fill(0);
  const players = Array.from({ length: n }, (_, i) => i);

  for (let s = 0; s < samples; s++) {
    // Random permutation
    const perm = shuffle([...players]);
    
    // Compute marginal contributions along this permutation
    let currentCoalition: number[] = [];
    let prevValue = v([]);
    
    for (const player of perm) {
      currentCoalition.push(player);
      const newValue = v([...currentCoalition]);
      contributions[player] += newValue - prevValue;
      prevValue = newValue;
    }
  }

  return contributions.map((c) => c / samples);
}

function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
