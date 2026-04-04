/**
 * Auction Algorithm for the Assignment Problem
 * Solves: max sum_i profit[i][assignment[i]] s.t. assignment is a permutation
 *
 * Based on Bertsekas' auction algorithm (1979).
 * Each unassigned "bidder" (row) bids for the most profitable "object" (column).
 * The highest bidder wins and the price of the object increases.
 * Converges to epsilon-optimal solution; with epsilon = 1/(n+1), exact integer solution.
 * Time complexity: O(n^3) worst case.
 */

interface AuctionResult {
  assignment: number[]; // assignment[i] = column assigned to row i
  totalProfit: number;
}

export function auctionAlgorithm(profit: number[][]): AuctionResult {
  const n = profit.length;
  const eps = 1 / (n + 1); // epsilon for epsilon-optimal solution

  // prices[j] = current price of object j
  const prices = new Array(n).fill(0);
  // assignment[i] = column assigned to row i (-1 = unassigned)
  const assignment = new Array(n).fill(-1);
  // owner[j] = row currently owning column j (-1 = unowned)
  const owner = new Array(n).fill(-1);

  // Unassigned bidders queue
  let unassigned: number[] = Array.from({ length: n }, (_, i) => i);

  const maxIter = n * n * n + n; // safety limit

  for (let iter = 0; iter < maxIter && unassigned.length > 0; iter++) {
    const nextUnassigned: number[] = [];

    for (const i of unassigned) {
      // Find best and second-best objects for bidder i
      let bestJ = -1;
      let bestVal = -Infinity;
      let secondBestVal = -Infinity;

      for (let j = 0; j < n; j++) {
        const val = profit[i][j] - prices[j];
        if (val > bestVal) {
          secondBestVal = bestVal;
          bestVal = val;
          bestJ = j;
        } else if (val > secondBestVal) {
          secondBestVal = val;
        }
      }

      if (bestJ === -1) continue;

      // Bid amount: best - second + eps
      const bid = bestVal - secondBestVal + eps;
      prices[bestJ] += bid;

      // Evict current owner if any
      if (owner[bestJ] !== -1) {
        assignment[owner[bestJ]] = -1;
        nextUnassigned.push(owner[bestJ]);
      }

      // Assign bidder i to object bestJ
      assignment[i] = bestJ;
      owner[bestJ] = i;
    }

    unassigned = nextUnassigned;
  }

  let totalProfit = 0;
  for (let i = 0; i < n; i++) {
    if (assignment[i] !== -1) {
      totalProfit += profit[i][assignment[i]];
    }
  }

  return { assignment, totalProfit };
}
