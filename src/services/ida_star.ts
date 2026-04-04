/**
 * IDA* (Iterative Deepening A*) search algorithm.
 * Memory-efficient optimal search using iterative threshold deepening.
 */

export interface IDAStarResult<S> {
  path: S[];
  cost: number;
}

const FOUND = Symbol("FOUND");

export function idaStar<S>(
  start: S,
  isGoal: (s: S) => boolean,
  heuristic: (s: S) => number,
  neighbors: (s: S) => Array<{ state: S; cost: number }>,
  key: (s: S) => string
): IDAStarResult<S> | null {
  if (isGoal(start)) return { path: [start], cost: 0 };

  let threshold = heuristic(start);
  const path: S[] = [start];
  const visited = new Set<string>([key(start)]);

  for (let iter = 0; iter < 1000; iter++) {
    const result = search(path, 0, threshold, isGoal, heuristic, neighbors, key, visited);
    if (result === FOUND) {
      return { path: [...path], cost: threshold };
    }
    if (result === Infinity) return null;
    // result is the new threshold
    threshold = result as number;
  }
  return null;
}

function search<S>(
  path: S[],
  g: number,
  threshold: number,
  isGoal: (s: S) => boolean,
  heuristic: (s: S) => number,
  neighbors: (s: S) => Array<{ state: S; cost: number }>,
  key: (s: S) => string,
  visited: Set<string>
): number | typeof FOUND {
  const node = path[path.length - 1];
  const f = g + heuristic(node);
  if (f > threshold) return f;
  if (isGoal(node)) return FOUND;

  let min = Infinity;
  for (const { state: next, cost } of neighbors(node)) {
    const k = key(next);
    if (visited.has(k)) continue;
    visited.add(k);
    path.push(next);
    const t = search(path, g + cost, threshold, isGoal, heuristic, neighbors, key, visited);
    if (t === FOUND) return FOUND;
    if ((t as number) < min) min = t as number;
    path.pop();
    visited.delete(k);
  }
  return min;
}
