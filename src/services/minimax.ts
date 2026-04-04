/**
 * Minimax algorithm with optional alpha-beta pruning for two-player zero-sum games.
 */

/**
 * Classic minimax: exhaustive search up to `depth`.
 * @param node      Current game state
 * @param depth     Remaining search depth
 * @param isMax     True if current player maximizes
 * @param evaluate  Terminal/leaf evaluator
 * @param children  Expand node into child nodes
 */
export function minimax<T>(
  node: T,
  depth: number,
  isMax: boolean,
  evaluate: (n: T) => number,
  children: (n: T) => T[]
): number {
  const kids = children(node);
  if (depth === 0 || kids.length === 0) return evaluate(node);
  if (isMax) {
    let best = -Infinity;
    for (const child of kids) {
      best = Math.max(best, minimax(child, depth - 1, false, evaluate, children));
    }
    return best;
  } else {
    let best = Infinity;
    for (const child of kids) {
      best = Math.min(best, minimax(child, depth - 1, true, evaluate, children));
    }
    return best;
  }
}

/**
 * Alpha-beta pruning version of minimax (same result, faster).
 */
export function alphabeta<T>(
  node: T,
  depth: number,
  alpha: number,
  beta: number,
  isMax: boolean,
  evaluate: (n: T) => number,
  children: (n: T) => T[]
): number {
  const kids = children(node);
  if (depth === 0 || kids.length === 0) return evaluate(node);
  if (isMax) {
    let value = -Infinity;
    for (const child of kids) {
      value = Math.max(value, alphabeta(child, depth - 1, alpha, beta, false, evaluate, children));
      alpha = Math.max(alpha, value);
      if (alpha >= beta) break; // beta cut-off
    }
    return value;
  } else {
    let value = Infinity;
    for (const child of kids) {
      value = Math.min(value, alphabeta(child, depth - 1, alpha, beta, true, evaluate, children));
      beta = Math.min(beta, value);
      if (beta <= alpha) break; // alpha cut-off
    }
    return value;
  }
}
