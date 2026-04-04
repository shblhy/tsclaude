/**
 * Lagrangian Relaxation: optimization technique for constrained combinatorial problems.
 * Relaxes hard constraints by adding penalty terms to the objective.
 * Uses subgradient optimization to find the best dual bound.
 *
 * Classic application: 0/1 Knapsack upper bound via weight constraint relaxation.
 */

export interface KnapsackItem {
  value: number;
  weight: number;
}

export interface RelaxationResult {
  lowerBound: number;  // best feasible solution found
  upperBound: number;  // best dual bound (from Lagrangian)
  lambda: number;      // final multiplier
}

/**
 * Lagrangian relaxation for 0/1 Knapsack.
 * Relaxes weight constraint: L(λ) = max Σ(v_i - λ*w_i)*x_i + λ*C
 * Each subproblem is trivially solved: take item i iff v_i > λ*w_i.
 * Subgradient method updates λ to minimize L(λ).
 */
export function lagrangianRelaxation(
  items: KnapsackItem[],
  capacity: number,
  maxIter = 200
): RelaxationResult {
  if (items.length === 0) return { lowerBound: 0, upperBound: 0, lambda: 0 };

  let lambda = 0;
  let bestUpper = Infinity;
  let bestLower = 0;
  let stepSize = 1.0;

  for (let iter = 0; iter < maxIter; iter++) {
    // Solve Lagrangian subproblem: take item i iff v_i - lambda * w_i > 0
    const selected: boolean[] = items.map((item) => item.value - lambda * item.weight > 0);

    // Lagrangian bound
    let lagBound = lambda * capacity;
    let totalWeight = 0;
    let totalValue = 0;
    for (let i = 0; i < items.length; i++) {
      lagBound += selected[i] ? items[i].value - lambda * items[i].weight : 0;
      if (selected[i]) {
        totalWeight += items[i].weight;
        totalValue += items[i].value;
      }
    }

    if (lagBound < bestUpper) bestUpper = lagBound;

    // Feasible solution: greedily drop items if over capacity
    const feasible = greedyFeasible(items, capacity);
    if (feasible > bestLower) bestLower = feasible;

    // Subgradient: g = C - Σ w_i * x_i (slack in weight constraint)
    const subgrad = capacity - totalWeight;

    // Update step size (Polyak-style)
    stepSize = (bestUpper - bestLower) / (subgrad * subgrad + 1e-10);
    stepSize = Math.min(stepSize, 2.0);

    // Update multiplier (projected to >= 0)
    lambda = Math.max(0, lambda - stepSize * subgrad);
  }

  return { lowerBound: bestLower, upperBound: bestUpper, lambda };
}

/** Greedy feasible solution: sort by value/weight ratio */
function greedyFeasible(items: KnapsackItem[], capacity: number): number {
  const sorted = [...items]
    .map((item, i) => ({ ...item, ratio: item.value / (item.weight || 1), idx: i }))
    .sort((a, b) => b.ratio - a.ratio);

  let remaining = capacity;
  let value = 0;
  for (const item of sorted) {
    if (item.weight <= remaining) {
      remaining -= item.weight;
      value += item.value;
    }
  }
  return value;
}

/**
 * Penalty method for constrained optimization.
 * Minimizes f(x) + ρ * max(0, g(x))^2 with increasing penalty ρ.
 */
export function penaltyMethod(
  f: (x: number) => number,
  g: (x: number) => number,    // constraint: g(x) <= 0
  x0: number,
  maxIter = 1000,
  tol = 1e-6
): { x: number; value: number } {
  let x = x0;
  let rho = 1.0;

  for (let iter = 0; iter < maxIter; iter++) {
    const prevX = x;
    // Penalized objective: minimize f(x) + rho * max(0, g(x))^2
    // Numerical gradient
    const eps = 1e-7;
    const gradF = (f(x + eps) - f(x - eps)) / (2 * eps);
    const gradG = (g(x + eps) - g(x - eps)) / (2 * eps);
    const grad = gradF + 2 * rho * Math.max(0, g(x)) * gradG;

    // Adaptive step size via line search (backtracking)
    let alpha = 1.0;
    const obj0 = f(x) + rho * Math.max(0, g(x)) ** 2;
    for (let ls = 0; ls < 50; ls++) {
      const xNew = x - alpha * grad;
      const objNew = f(xNew) + rho * Math.max(0, g(xNew)) ** 2;
      if (objNew < obj0 - 1e-4 * alpha * grad * grad) break;
      alpha *= 0.5;
    }

    x = x - alpha * grad;

    if (Math.abs(x - prevX) < tol) break;
    if (iter % 50 === 49) rho *= 2; // increase penalty slowly
  }

  return { x, value: f(x) };
}

/**
 * Welfare maximization: assign each item to the agent with highest bid.
 * Used in combinatorial auction theory.
 */
export function welfareMaximization(
  bids: number[][]  // bids[agent][item]
): { totalValue: number; allocation: number[] } {
  const numItems = bids[0]?.length ?? 0;
  const allocation: number[] = [];
  let totalValue = 0;

  for (let item = 0; item < numItems; item++) {
    let bestAgent = 0;
    let bestBid = bids[0]?.[item] ?? 0;
    for (let agent = 1; agent < bids.length; agent++) {
      if ((bids[agent][item] ?? 0) > bestBid) {
        bestBid = bids[agent][item];
        bestAgent = agent;
      }
    }
    allocation.push(bestAgent);
    totalValue += bestBid;
  }

  return { totalValue, allocation };
}
