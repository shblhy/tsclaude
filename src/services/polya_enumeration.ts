/**
 * Polya Enumeration Theorem: count distinct colorings of a set under a group action.
 * Permutations are given as 1-indexed arrays.
 */

/** Represent one term in cycle index: product of a_i^e_i with coefficient */
export interface CycleTerm {
  exponents: number[]; // exponents[i] = exponent of a_{i+1}
  coeff: number;
}

/** Compute cycle structure of a permutation (1-indexed) */
function cycleStructure(perm: number[]): number[] {
  const n = perm.length;
  const visited = new Uint8Array(n + 1);
  const counts = new Array(n + 1).fill(0); // counts[len] = number of cycles of length len
  for (let start = 1; start <= n; start++) {
    if (!visited[start]) {
      let len = 0;
      let cur = start;
      while (!visited[cur]) {
        visited[cur] = 1;
        cur = perm[cur - 1];
        len++;
      }
      counts[len]++;
    }
  }
  return counts; // counts[1..n]
}

/** Compute cycle index of the group as list of terms */
export function cycleIndex(permutations: number[][]): CycleTerm[] {
  const size = permutations[0].length;
  const terms: CycleTerm[] = [];

  for (const perm of permutations) {
    const cs = cycleStructure(perm);
    // exponents[i] = number of cycles of length i+1, trim trailing zeros
    let exponents = cs.slice(1, size + 1);
    while (exponents.length > 0 && exponents[exponents.length - 1] === 0) {
      exponents = exponents.slice(0, exponents.length - 1);
    }
    // Check if same term already exists
    let found = false;
    for (const term of terms) {
      if (term.exponents.length === exponents.length &&
          term.exponents.every((e, i) => e === exponents[i])) {
        term.coeff++;
        found = true;
        break;
      }
    }
    if (!found) terms.push({ exponents: [...exponents], coeff: 1 });
  }

  // Normalize coefficients by group size
  return terms;
}

/**
 * Apply Polya's theorem: count distinct colorings with `numColors` colors.
 * permutations: array of permutations (each is 1-indexed array of length n)
 * Returns integer count.
 */
export function polyaCount(permutations: number[][], numColors: number): number {
  const groupSize = permutations.length;
  let total = 0;

  for (const perm of permutations) {
    const cs = cycleStructure(perm);
    // Contribution: numColors^(number of cycles)
    const numCycles = cs.reduce((s, v) => s + v, 0);
    total += Math.pow(numColors, numCycles);
  }

  return total / groupSize;
}
