// IDA* (Iterative Deepening A*): memory-efficient optimal search with heuristic

export interface IDAResult<S> {
  path: S[];
  cost: number;
}

export function idaStar<S>(
  start: S,
  isGoal: (s: S) => boolean,
  heuristic: (s: S) => number,
  successors: (s: S) => [S, number][],
  maxBound: number = 1e9
): IDAResult<S> | null {
  if (isGoal(start)) return { path: [start], cost: 0 };

  let bound = heuristic(start);
  const path: S[] = [start];

  for (let iter = 0; iter < 1000 && bound <= maxBound; iter++) {
    const result = search(path, 0, bound, isGoal, heuristic, successors);
    if (result.found) {
      return { path: [...path], cost: result.cost };
    }
    if (result.nextBound === Infinity) return null;
    bound = result.nextBound;
  }
  return null;
}

function search<S>(
  path: S[],
  g: number,
  bound: number,
  isGoal: (s: S) => boolean,
  heuristic: (s: S) => number,
  successors: (s: S) => [S, number][]
): { found: boolean; cost: number; nextBound: number } {
  const current = path[path.length - 1];
  const f = g + heuristic(current);
  if (f > bound) return { found: false, cost: 0, nextBound: f };
  if (isGoal(current)) return { found: true, cost: g, nextBound: bound };

  let min = Infinity;
  for (const [next, cost] of successors(current)) {
    // Avoid cycles
    if (path.some(p => JSON.stringify(p) === JSON.stringify(next))) continue;
    path.push(next);
    const result = search(path, g + cost, bound, isGoal, heuristic, successors);
    if (result.found) return result;
    if (result.nextBound < min) min = result.nextBound;
    path.pop();
  }
  return { found: false, cost: 0, nextBound: min };
}
