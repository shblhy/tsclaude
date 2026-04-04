/**
 * Sprague-Grundy Theorem
 *
 * Every impartial game position has a Grundy value (nimber).
 * G(pos) = mex({ G(move) : move reachable from pos })
 * Combined game XOR: first player wins iff XOR of all Grundy values ≠ 0.
 */

/** Minimum excludant (mex): smallest non-negative integer not in the set */
export function mex(reachable: Set<number>): number {
  let m = 0;
  while (reachable.has(m)) m++;
  return m;
}

/** Grundy value for a Nim pile of size n (answer is simply n) */
export function grundyNim(n: number): number {
  return n;
}

/**
 * Compute Grundy value for a subtraction game with given move set.
 * From position n, player can remove any value in moves (if n >= move).
 * Uses memoised DP.
 */
export function grundyGame(n: number, moves: number[]): number {
  const memo = new Map<number, number>();

  function g(pos: number): number {
    if (memo.has(pos)) return memo.get(pos)!;
    const reachable = new Set<number>();
    for (const m of moves) {
      if (pos >= m) reachable.add(g(pos - m));
    }
    const val = mex(reachable);
    memo.set(pos, val);
    return val;
  }

  return g(n);
}

/** XOR of Grundy values for a multi-pile Nim game */
export function nimXor(piles: number[]): number {
  return piles.reduce((xor, pile) => xor ^ pile, 0);
}

/** First player wins iff XOR of all pile sizes ≠ 0 */
export function isWinningPosition(piles: number[]): boolean {
  return nimXor(piles) !== 0;
}
