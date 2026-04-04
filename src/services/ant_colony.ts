export interface ACOOptions {
  numAnts: number;
  maxIterations: number;
  alpha: number;  // pheromone exponent
  beta: number;   // heuristic exponent (1/dist)
  rho: number;    // evaporation rate [0,1]
  Q: number;      // pheromone deposit constant
}

export interface ACOResult {
  tour: number[];
  distance: number;
  iterations: number;
}

/**
 * Ant Colony Optimization for the Travelling Salesman Problem.
 * Uses pheromone trails and heuristic information (1/dist) to guide construction.
 * O(maxIter * numAnts * n^2) time, O(n^2) space for pheromone matrix.
 */
export class AntColonyOptimization {
  constructor(private readonly opts: ACOOptions) {}

  solveTSP(dist: number[][]): ACOResult {
    const n = dist.length;
    // Initialize pheromone matrix
    const pheromone: number[][] = Array.from({length: n}, () => new Array(n).fill(1));

    let bestTour: number[] = [];
    let bestDist = Infinity;

    const tourDistance = (tour: number[]) => {
      let d = 0;
      for (let i = 0; i < tour.length; i++)
        d += dist[tour[i]][tour[(i+1) % tour.length]];
      return d;
    };

    for (let iter = 0; iter < this.opts.maxIterations; iter++) {
      const allTours: number[][] = [];

      // Construct ant tours
      for (let a = 0; a < this.opts.numAnts; a++) {
        const start = Math.floor(Math.random() * n);
        const visited = new Set<number>([start]);
        const tour: number[] = [start];

        while (tour.length < n) {
          const current = tour[tour.length - 1];
          let totalProb = 0;
          const probs: {node: number, prob: number}[] = [];

          for (let j = 0; j < n; j++) {
            if (!visited.has(j) && dist[current][j] > 0) {
              const eta = 1 / dist[current][j];
              const prob = Math.pow(pheromone[current][j], this.opts.alpha) *
                           Math.pow(eta, this.opts.beta);
              probs.push({node: j, prob});
              totalProb += prob;
            }
          }

          if (probs.length === 0) break;
          let r = Math.random() * totalProb;
          let chosen = probs[probs.length - 1].node;
          for (const {node, prob} of probs) {
            r -= prob;
            if (r <= 0) { chosen = node; break; }
          }
          visited.add(chosen);
          tour.push(chosen);
        }
        allTours.push(tour);

        const d = tourDistance(tour);
        if (d < bestDist) { bestTour = tour; bestDist = d; }
      }

      // Evaporate pheromones
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++)
          pheromone[i][j] *= (1 - this.opts.rho);

      // Deposit pheromones
      for (const tour of allTours) {
        const d = tourDistance(tour);
        const deposit = this.opts.Q / d;
        for (let i = 0; i < tour.length; i++) {
          const a = tour[i], b = tour[(i+1) % tour.length];
          pheromone[a][b] += deposit;
          pheromone[b][a] += deposit;
        }
      }
    }

    return { tour: bestTour, distance: bestDist, iterations: this.opts.maxIterations };
  }
}
