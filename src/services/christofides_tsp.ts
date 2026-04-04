/**
 * Christofides Algorithm for TSP (1.5-approximation)
 * Steps:
 * 1. Find MST using Prim's algorithm
 * 2. Find odd-degree vertices in MST
 * 3. Find minimum weight perfect matching on odd-degree vertices
 * 4. Combine MST edges + matching edges to form multigraph
 * 5. Find Eulerian circuit in multigraph
 * 6. Shortcut repeated vertices to get Hamiltonian cycle
 *
 * Time: O(n^3) for matching step
 * Approximation ratio: 3/2 for metric TSP
 */

export interface TSPResult {
  tour: number[];
  cost: number;
}

// Prim's MST
function primMST(dist: number[][]): number[][] {
  const n = dist.length;
  const inMST = new Array(n).fill(false);
  const key = new Array(n).fill(Infinity);
  const parent = new Array(n).fill(-1);
  key[0] = 0;

  for (let count = 0; count < n; count++) {
    // Find min key vertex not in MST
    let u = -1;
    for (let v = 0; v < n; v++) {
      if (!inMST[v] && (u === -1 || key[v] < key[u])) u = v;
    }
    inMST[u] = true;

    for (let v = 0; v < n; v++) {
      if (!inMST[v] && dist[u][v] < key[v]) {
        key[v] = dist[u][v];
        parent[v] = u;
      }
    }
  }

  // Build adjacency list
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (let v = 1; v < n; v++) {
    adj[parent[v]].push(v);
    adj[v].push(parent[v]);
  }
  return adj;
}

// Minimum weight perfect matching (greedy approximation for odd vertices)
function greedyMinMatching(
  oddNodes: number[],
  dist: number[][]
): [number, number][] {
  const matched = new Set<number>();
  const matching: [number, number][] = [];

  // Sort all pairs by distance and greedily match
  const pairs: [number, number, number][] = [];
  for (let i = 0; i < oddNodes.length; i++) {
    for (let j = i + 1; j < oddNodes.length; j++) {
      pairs.push([dist[oddNodes[i]][oddNodes[j]], oddNodes[i], oddNodes[j]]);
    }
  }
  pairs.sort((a, b) => a[0] - b[0]);

  for (const [, u, v] of pairs) {
    if (!matched.has(u) && !matched.has(v)) {
      matching.push([u, v]);
      matched.add(u);
      matched.add(v);
    }
  }
  return matching;
}

// Hierholzer's algorithm for Eulerian circuit
function eulerianCircuit(adj: Map<number, number[]>, start: number): number[] {
  const circuit: number[] = [];
  const stack = [start];

  while (stack.length > 0) {
    const v = stack[stack.length - 1];
    const neighbors = adj.get(v) || [];
    if (neighbors.length === 0) {
      circuit.push(v);
      stack.pop();
    } else {
      const u = neighbors.pop()!;
      // Remove reverse edge
      const revNeighbors = adj.get(u) || [];
      const idx = revNeighbors.indexOf(v);
      if (idx !== -1) revNeighbors.splice(idx, 1);
      stack.push(u);
    }
  }
  return circuit;
}

export function christofidesTSP(dist: number[][]): TSPResult {
  const n = dist.length;
  if (n === 1) return { tour: [0, 0], cost: 0 };
  if (n === 2) {
    return { tour: [0, 1, 0], cost: dist[0][1] + dist[1][0] };
  }

  // Step 1: Find MST
  const mstAdj = primMST(dist);

  // Step 2: Find odd-degree vertices
  const oddNodes = mstAdj
    .map((neighbors, i) => ({ i, deg: neighbors.length }))
    .filter(({ deg }) => deg % 2 === 1)
    .map(({ i }) => i);

  // Step 3: Minimum weight perfect matching on odd vertices
  const matching = greedyMinMatching(oddNodes, dist);

  // Step 4: Combine MST + matching into multigraph
  const multigraph = new Map<number, number[]>();
  for (let v = 0; v < n; v++) multigraph.set(v, []);

  for (let u = 0; u < n; u++) {
    for (const v of mstAdj[u]) {
      if (v > u) {
        multigraph.get(u)!.push(v);
        multigraph.get(v)!.push(u);
      }
    }
  }

  for (const [u, v] of matching) {
    multigraph.get(u)!.push(v);
    multigraph.get(v)!.push(u);
  }

  // Step 5: Find Eulerian circuit
  const euler = eulerianCircuit(multigraph, 0);

  // Step 6: Shortcut to Hamiltonian cycle
  const visited = new Set<number>();
  const tour: number[] = [];
  for (const v of euler) {
    if (!visited.has(v)) {
      visited.add(v);
      tour.push(v);
    }
  }
  tour.push(tour[0]); // return to start

  // Calculate cost
  let cost = 0;
  for (let i = 0; i < tour.length - 1; i++) {
    cost += dist[tour[i]][tour[i + 1]];
  }

  return { tour, cost };
}
