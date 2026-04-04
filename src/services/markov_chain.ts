/**
 * Markov Chain
 * Discrete-time Markov chain with finite state space.
 * Supports simulation, stationary distribution via power iteration,
 * and n-step transition probability computation.
 */

export class MarkovChain {
  private stateIndex: Map<string, number>;
  private states: string[];
  private matrix: number[][];

  constructor(states: string[], transitionMatrix: number[][]) {
    this.states = states;
    this.matrix = transitionMatrix;
    this.stateIndex = new Map(states.map((s, i) => [s, i]));
  }

  next(state: string): string {
    const i = this.stateIndex.get(state);
    if (i === undefined) throw new Error(`Unknown state: ${state}`);
    const row = this.matrix[i];
    const r = Math.random();
    let cumsum = 0;
    for (let j = 0; j < row.length; j++) {
      cumsum += row[j];
      if (r < cumsum) return this.states[j];
    }
    return this.states[row.length - 1];
  }

  simulate(initialState: string, steps: number): string[] {
    const path = [initialState];
    let current = initialState;
    for (let i = 0; i < steps; i++) {
      current = this.next(current);
      path.push(current);
    }
    return path;
  }

  stationaryDistribution(iterations = 10000): number[] {
    const n = this.states.length;
    // Power iteration: start with uniform distribution
    let dist = new Array(n).fill(1 / n);
    for (let iter = 0; iter < iterations; iter++) {
      const next = new Array(n).fill(0);
      for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
          next[j] += dist[i] * this.matrix[i][j];
        }
      }
      dist = next;
    }
    return dist;
  }

  nStepProbability(from: string, to: string, steps: number): number {
    const n = this.states.length;
    const fromIdx = this.stateIndex.get(from);
    const toIdx = this.stateIndex.get(to);
    if (fromIdx === undefined || toIdx === undefined) return 0;

    // Matrix exponentiation
    let result = eye(n);
    let base = this.matrix.map(row => [...row]);

    let exp = steps;
    while (exp > 0) {
      if (exp % 2 === 1) result = matMul(result, base, n);
      base = matMul(base, base, n);
      exp = Math.floor(exp / 2);
    }
    return result[fromIdx][toIdx];
  }

  empiricalDistribution(initialState: string, steps: number): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const s of this.states) counts[s] = 0;
    const path = this.simulate(initialState, steps);
    for (const s of path) counts[s]++;
    const total = path.length;
    const dist: Record<string, number> = {};
    for (const s of this.states) dist[s] = counts[s] / total;
    return dist;
  }
}

function eye(n: number): number[][] {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  );
}

function matMul(A: number[][], B: number[][], n: number): number[][] {
  const C = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < n; k++) {
      for (let j = 0; j < n; j++) {
        C[i][j] += A[i][k] * B[k][j];
      }
    }
  }
  return C;
}
