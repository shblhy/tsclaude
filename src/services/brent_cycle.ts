/**
 * Brent's Cycle Detection Algorithm.
 * An improvement over Floyd's tortoise-and-hare algorithm.
 * Uses a "teleporting tortoise" that doubles its period at each step.
 * O(lambda + mu) time, O(1) space.
 * Returns cycle length (lambda) and cycle start index (mu).
 */

export interface CycleResult {
  /** Length of the cycle. */
  lambda: number;
  /** Index where the cycle starts (0-based steps from initial value). */
  mu: number;
}

/**
 * Detect cycle using Brent's algorithm.
 * @param x0 Initial value
 * @param f Function mapping each value to the next
 */
export function brentCycleDetect<T>(x0: T, f: (x: T) => T): CycleResult {
  // Phase 1: Find cycle length (lambda)
  let power = 1;
  let lambda = 1;
  let tortoise = x0;
  let hare = f(x0);

  while (tortoise !== hare) {
    if (power === lambda) {
      tortoise = hare;
      power *= 2;
      lambda = 0;
    }
    hare = f(hare);
    lambda++;
  }

  // Phase 2: Find cycle start (mu)
  tortoise = x0;
  hare = x0;
  for (let i = 0; i < lambda; i++) {
    hare = f(hare);
  }

  let mu = 0;
  while (tortoise !== hare) {
    tortoise = f(tortoise);
    hare = f(hare);
    mu++;
  }

  return { lambda, mu };
}

/** Alias with more descriptive name. */
export const brentFindCycleStart = brentCycleDetect;
