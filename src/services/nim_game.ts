/**
 * Nim game theory: XOR (Nim-sum) analysis, winning move finder, and Misere Nim.
 *
 * Normal Nim: player who takes the last stone WINS.
 * Misere Nim:  player who takes the last stone LOSES.
 *
 * Sprague-Grundy theorem: position is losing iff Nim-sum (XOR of all piles) = 0.
 * Misere: same strategy EXCEPT when all piles are <= 1, invert the decision.
 */

/** Returns the Nim-sum (XOR of all pile sizes). 0 means losing position. */
export function nimXor(piles: number[]): number {
  return piles.reduce((acc, p) => acc ^ p, 0);
}

/** Find a winning move: returns { pile index, amount to remove } or null if losing. */
export function nimWinningMove(piles: number[]): { pile: number; remove: number } | null {
  const xorSum = nimXor(piles);
  if (xorSum === 0) return null; // already losing position
  for (let i = 0; i < piles.length; i++) {
    const target = piles[i] ^ xorSum;
    if (target < piles[i]) {
      return { pile: i, remove: piles[i] - target };
    }
  }
  return null; // should not reach here
}

/**
 * Misere Nim: returns true if current player WINS.
 * Strategy: play normal nim EXCEPT when all piles are 0 or 1,
 * in which case you want an ODD number of piles of size 1 to LOSE,
 * so win if number of piles of size 1 is EVEN.
 */
export function misereNim(piles: number[]): boolean {
  const allSmall = piles.every((p) => p <= 1);
  if (allSmall) {
    // Win if number of non-empty piles is even (so opponent takes last)
    const nonEmpty = piles.filter((p) => p === 1).length;
    return nonEmpty % 2 === 0;
  }
  // Otherwise use normal nim strategy: win iff XOR != 0
  return nimXor(piles) !== 0;
}
