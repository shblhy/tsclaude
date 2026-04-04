/**
 * Negamax algorithm: unified minimax variant using color (-1/+1) to negate scores.
 * Both players maximise from their own perspective.
 */

export function negamax<T>(
  node: T,
  depth: number,
  color: number,
  evaluate: (n: T, color: number) => number,
  children: (n: T) => T[]
): number {
  const kids = children(node);
  if (depth === 0 || kids.length === 0) return evaluate(node, color);
  let value = -Infinity;
  for (const child of kids) {
    value = Math.max(value, -negamax(child, depth - 1, -color, evaluate, children));
  }
  return value;
}

export function negamaxAB<T>(
  node: T,
  depth: number,
  alpha: number,
  beta: number,
  color: number,
  evaluate: (n: T, color: number) => number,
  children: (n: T) => T[]
): number {
  const kids = children(node);
  if (depth === 0 || kids.length === 0) return evaluate(node, color);
  let value = -Infinity;
  for (const child of kids) {
    value = Math.max(
      value,
      -negamaxAB(child, depth - 1, -beta, -alpha, -color, evaluate, children)
    );
    alpha = Math.max(alpha, value);
    if (alpha >= beta) break;
  }
  return value;
}
