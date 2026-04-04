// TSP Approximations: Nearest Neighbor heuristic + 2-opt local search

export interface TSPResult {
  tour: number[];
  cost: number;
}

function tourCost(tour: number[], dist: number[][]): number {
  let cost = 0;
  for (let i = 0; i < tour.length - 1; i++) {
    cost += dist[tour[i]][tour[i + 1]];
  }
  return cost;
}

export function nearestNeighborTSP(dist: number[][]): TSPResult {
  const n = dist.length;
  if (n === 1) return { tour: [0, 0], cost: 0 };
  const visited = new Array(n).fill(false);
  const tour = [0];
  visited[0] = true;
  for (let step = 1; step < n; step++) {
    const last = tour[tour.length - 1];
    let nearest = -1;
    let nearestDist = Infinity;
    for (let j = 0; j < n; j++) {
      if (!visited[j] && dist[last][j] < nearestDist) {
        nearestDist = dist[last][j];
        nearest = j;
      }
    }
    tour.push(nearest);
    visited[nearest] = true;
  }
  tour.push(tour[0]); // return to start
  return { tour, cost: tourCost(tour, dist) };
}

export function twoOptTSP(dist: number[][]): TSPResult {
  const n = dist.length;
  let { tour } = nearestNeighborTSP(dist);
  let improved = true;
  while (improved) {
    improved = false;
    for (let i = 1; i < n - 1; i++) {
      for (let j = i + 1; j < n; j++) {
        // Try reversing segment [i..j]
        const a = tour[i - 1], b = tour[i], c = tour[j], d = tour[j + 1];
        const before = dist[a][b] + dist[c][d];
        const after = dist[a][c] + dist[b][d];
        if (after < before) {
          // Reverse segment i..j
          let lo = i, hi = j;
          while (lo < hi) {
            [tour[lo], tour[hi]] = [tour[hi], tour[lo]];
            lo++;
            hi--;
          }
          improved = true;
        }
      }
    }
  }
  return { tour, cost: tourCost(tour, dist) };
}
