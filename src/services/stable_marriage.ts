/**
 * Stable Marriage Problem (Gale-Shapley Algorithm)
 * Finds a stable matching between two equal-sized sets using the deferred
 * acceptance algorithm. Proposer-optimal: O(n^2) time.
 */
export class StableMarriage {
  private n: number;
  private proposerPrefs: number[][];
  private receiverPrefs: number[][];

  constructor(proposerPrefs: number[][], receiverPrefs: number[][]) {
    this.n = proposerPrefs.length;
    this.proposerPrefs = proposerPrefs;
    this.receiverPrefs = receiverPrefs;
  }

  /**
   * Run Gale-Shapley algorithm.
   * Returns matching[proposer] = receiver.
   */
  solve(): number[] {
    const n = this.n;
    const proposerPartner = new Array<number>(n).fill(-1);
    const receiverPartner = new Array<number>(n).fill(-1);
    const proposerNext = new Array<number>(n).fill(0); // next proposal index

    // Precompute receiver preference ranks
    const receiverRank: number[][] = Array.from({ length: n }, () =>
      new Array<number>(n)
    );
    for (let r = 0; r < n; r++) {
      for (let rank = 0; rank < n; rank++) {
        receiverRank[r][this.receiverPrefs[r][rank]] = rank;
      }
    }

    const free: number[] = Array.from({ length: n }, (_, i) => i);

    while (free.length > 0) {
      const p = free.pop()!;
      const r = this.proposerPrefs[p][proposerNext[p]++];

      if (receiverPartner[r] === -1) {
        // Receiver is free
        receiverPartner[r] = p;
        proposerPartner[p] = r;
      } else {
        const currentP = receiverPartner[r];
        if (receiverRank[r][p] < receiverRank[r][currentP]) {
          // Receiver prefers new proposer
          receiverPartner[r] = p;
          proposerPartner[p] = r;
          proposerPartner[currentP] = -1;
          free.push(currentP);
        } else {
          // Receiver stays with current partner
          free.push(p);
        }
      }
    }

    return proposerPartner;
  }

  /** Check if a given matching is stable */
  isStable(matching: number[]): boolean {
    const n = this.n;
    const reverseMatching = new Array<number>(n);
    for (let p = 0; p < n; p++) {
      reverseMatching[matching[p]] = p;
    }

    const receiverRank: number[][] = Array.from({ length: n }, () =>
      new Array<number>(n)
    );
    for (let r = 0; r < n; r++) {
      for (let rank = 0; rank < n; rank++) {
        receiverRank[r][this.receiverPrefs[r][rank]] = rank;
      }
    }

    const proposerRank: number[][] = Array.from({ length: n }, () =>
      new Array<number>(n)
    );
    for (let p = 0; p < n; p++) {
      for (let rank = 0; rank < n; rank++) {
        proposerRank[p][this.proposerPrefs[p][rank]] = rank;
      }
    }

    // Check for blocking pair
    for (let p = 0; p < n; p++) {
      for (let r = 0; r < n; r++) {
        if (matching[p] === r) continue;
        // (p, r) is a blocking pair if:
        // p prefers r over matching[p], AND r prefers p over reverseMatching[r]
        if (
          proposerRank[p][r] < proposerRank[p][matching[p]] &&
          receiverRank[r][p] < receiverRank[r][reverseMatching[r]]
        ) {
          return false;
        }
      }
    }
    return true;
  }
}
