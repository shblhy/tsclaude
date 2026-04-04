export interface PSOOptions {
  swarmSize: number;
  maxIterations: number;
  inertia: number;         // w: velocity inertia weight
  cognitiveWeight: number; // c1: personal best influence
  socialWeight: number;    // c2: global best influence
  bounds: [number, number][]; // [min, max] per dimension
}

export interface PSOResult {
  bestPosition: number[];
  bestCost: number;
  iterations: number;
}

/**
 * Particle Swarm Optimization: population-based metaheuristic inspired by social behavior.
 * Each particle tracks personal best and follows global best. O(swarmSize * maxIter * dim).
 */
export class ParticleSwarmOptimization {
  constructor(private readonly opts: PSOOptions) {}

  minimize(objective: (x: number[]) => number): PSOResult {
    const dim = this.opts.bounds.length;
    const n = this.opts.swarmSize;

    const positions: number[][] = [];
    const velocities: number[][] = [];
    const personalBest: number[][] = [];
    const personalBestCost: number[] = [];

    // Initialize particles
    for (let i = 0; i < n; i++) {
      const pos = this.opts.bounds.map(([lo, hi]) => lo + Math.random() * (hi - lo));
      const vel = this.opts.bounds.map(([lo, hi]) => (Math.random() - 0.5) * (hi - lo) * 0.1);
      positions.push(pos);
      velocities.push(vel);
      personalBest.push([...pos]);
      personalBestCost.push(objective(pos));
    }

    // Find initial global best
    let gBestIdx = personalBestCost.indexOf(Math.min(...personalBestCost));
    let globalBest = [...personalBest[gBestIdx]];
    let globalBestCost = personalBestCost[gBestIdx];

    let iter = 0;
    for (iter = 0; iter < this.opts.maxIterations; iter++) {
      for (let i = 0; i < n; i++) {
        for (let d = 0; d < dim; d++) {
          const r1 = Math.random();
          const r2 = Math.random();
          velocities[i][d] =
            this.opts.inertia * velocities[i][d] +
            this.opts.cognitiveWeight * r1 * (personalBest[i][d] - positions[i][d]) +
            this.opts.socialWeight * r2 * (globalBest[d] - positions[i][d]);

          positions[i][d] += velocities[i][d];
          // Clamp to bounds
          const [lo, hi] = this.opts.bounds[d];
          positions[i][d] = Math.max(lo, Math.min(hi, positions[i][d]));
        }

        const c = objective(positions[i]);
        if (c < personalBestCost[i]) {
          personalBest[i] = [...positions[i]];
          personalBestCost[i] = c;
          if (c < globalBestCost) {
            globalBest = [...positions[i]];
            globalBestCost = c;
          }
        }
      }
    }

    return { bestPosition: globalBest, bestCost: globalBestCost, iterations: iter };
  }
}
