export interface TabuOptions {
  tabuTenure: number;       // how long a solution stays tabu
  maxIterations: number;
  neighborhoodSize: number; // max neighbors to evaluate per iteration
}

export interface TabuResult<T> {
  best: T;
  bestCost: number;
  iterations: number;
}

/**
 * Tabu Search: local search metaheuristic that uses a tabu list to avoid revisiting
 * recent solutions, helping escape local minima. O(maxIter * neighborhoodSize) time.
 */
export class TabuSearch {
  constructor(private readonly opts: TabuOptions) {}

  minimize<T>(
    initial: T,
    cost: (solution: T) => number,
    neighbors: (solution: T) => T[]
  ): TabuResult<T> {
    let current = initial;
    let currentCost = cost(current);
    let best = current;
    let bestCost = currentCost;

    // Tabu list stores stringified solutions with remaining tenure
    const tabuMap = new Map<string, number>();
    const key = (s: T) => JSON.stringify(s);

    tabuMap.set(key(current), this.opts.tabuTenure);

    let iter = 0;
    for (iter = 0; iter < this.opts.maxIterations; iter++) {
      // Age tabu list
      for (const [k, v] of tabuMap) {
        if (v <= 1) tabuMap.delete(k);
        else tabuMap.set(k, v - 1);
      }

      const nbrs = neighbors(current);
      let bestNeighbor: T | null = null;
      let bestNeighborCost = Infinity;
      let bestTabuNeighbor: T | null = null;
      let bestTabuCost = Infinity;

      for (const nbr of nbrs) {
        const c = cost(nbr);
        const k = key(nbr);
        if (tabuMap.has(k)) {
          // Aspiration: accept tabu if it beats global best
          if (c < bestCost && c < bestTabuCost) {
            bestTabuNeighbor = nbr;
            bestTabuCost = c;
          }
        } else {
          if (c < bestNeighborCost) {
            bestNeighbor = nbr;
            bestNeighborCost = c;
          }
        }
      }

      // Choose move: prefer non-tabu, but use aspiration if better
      let chosen: T | null = null;
      let chosenCost = Infinity;
      if (bestNeighbor !== null && (bestTabuNeighbor === null || bestNeighborCost <= bestTabuCost)) {
        chosen = bestNeighbor;
        chosenCost = bestNeighborCost;
      } else if (bestTabuNeighbor !== null) {
        chosen = bestTabuNeighbor;
        chosenCost = bestTabuCost;
      }

      if (chosen === null) break;

      current = chosen;
      currentCost = chosenCost;
      tabuMap.set(key(current), this.opts.tabuTenure);

      if (currentCost < bestCost) {
        best = current;
        bestCost = currentCost;
      }
    }

    return { best, bestCost, iterations: iter };
  }
}
