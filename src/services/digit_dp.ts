/**
 * DigitDP - Digit Dynamic Programming for counting numbers satisfying constraints.
 * Template for counting numbers in [1..N] satisfying digit-based predicates.
 * State: (position, tight, accumulated_state, started)
 */

/** Count numbers in [1..n] whose digit sum is divisible by k */
export function countDigitSum(n: number, k: number): number {
  const digits = String(n).split('').map(Number);
  const len = digits.length;
  // dp[tight][sum_mod_k][started]
  // Use top-down memoization
  const memo = new Map<string, number>();

  function dp(pos: number, tight: boolean, sumMod: number, started: boolean): number {
    if (pos === len) {
      return (started && sumMod === 0) ? 1 : 0;
    }
    const key = `${pos},${tight ? 1 : 0},${sumMod},${started ? 1 : 0}`;
    if (memo.has(key)) return memo.get(key)!;
    const limit = tight ? digits[pos] : 9;
    let result = 0;
    for (let d = 0; d <= limit; d++) {
      const newTight = tight && d === limit;
      const newStarted = started || d > 0;
      const newSum = newStarted ? (sumMod + d) % k : 0;
      result += dp(pos + 1, newTight, newSum, newStarted);
    }
    memo.set(key, result);
    return result;
  }

  return dp(0, true, 0, false);
}

/** Count numbers in [1..n] that do not contain digit 'forbidden' */
export function countNumbersWithoutDigit(n: number, forbidden: number): number {
  const digits = String(n).split('').map(Number);
  const len = digits.length;
  const memo = new Map<string, number>();

  function dp(pos: number, tight: boolean, started: boolean): number {
    if (pos === len) return started ? 1 : 0;
    const key = `${pos},${tight ? 1 : 0},${started ? 1 : 0}`;
    if (memo.has(key)) return memo.get(key)!;
    const limit = tight ? digits[pos] : 9;
    let result = 0;
    for (let d = 0; d <= limit; d++) {
      if (started && d === forbidden) continue;
      if (!started && d === 0) { result += dp(pos + 1, tight && d === limit, false); continue; }
      if (!started && d === forbidden) continue;
      result += dp(pos + 1, tight && d === limit, true);
    }
    memo.set(key, result);
    return result;
  }

  return dp(0, true, false);
}

/** Count all valid positive numbers up to n (baseline: counts 1..n) */
export function countNumbersUpTo(n: number): number {
  return n; // trivial case for testing the pattern
}
