/**
 * Viterbi Algorithm for Hidden Markov Model (HMM) decoding.
 * Finds the most likely sequence of hidden states given observations.
 * Uses log probabilities to avoid numerical underflow.
 * Time complexity: O(T * S^2) where T = sequence length, S = number of states.
 */

export class Viterbi {
  private states: string[];
  private startProb: Record<string, number>;
  private transProb: Record<string, Record<string, number>>;
  private emitProb: Record<string, Record<string, number>>;

  constructor(
    states: string[],
    startProb: Record<string, number>,
    transProb: Record<string, Record<string, number>>,
    emitProb: Record<string, Record<string, number>>
  ) {
    this.states = states;
    this.startProb = startProb;
    this.transProb = transProb;
    this.emitProb = emitProb;
  }

  private logProb(p: number): number {
    return p <= 0 ? -Infinity : Math.log(p);
  }

  /**
   * Decode the most likely hidden state sequence for the given observations.
   * Returns the Viterbi path and its probability.
   */
  decode(observations: string[]): { path: string[]; probability: number } {
    const T = observations.length;
    const S = this.states.length;

    if (T === 0) return { path: [], probability: 0 };

    // viterbi[t][s] = log probability of best path ending at state s at time t
    const viterbi: number[][] = Array.from({ length: T }, () =>
      new Array(S).fill(-Infinity)
    );
    // backpointer[t][s] = state index at t-1 that maximizes viterbi[t][s]
    const backptr: number[][] = Array.from({ length: T }, () =>
      new Array(S).fill(-1)
    );

    // Initialization (t=0)
    for (let s = 0; s < S; s++) {
      const state = this.states[s];
      const startP = this.logProb(this.startProb[state] ?? 0);
      const emitP = this.logProb(
        this.emitProb[state]?.[observations[0]] ?? 0
      );
      viterbi[0][s] = startP + emitP;
    }

    // Recursion
    for (let t = 1; t < T; t++) {
      for (let s = 0; s < S; s++) {
        const state = this.states[s];
        const emitP = this.logProb(
          this.emitProb[state]?.[observations[t]] ?? 0
        );

        let bestProb = -Infinity;
        let bestPrev = -1;

        for (let prev = 0; prev < S; prev++) {
          const prevState = this.states[prev];
          const transP = this.logProb(
            this.transProb[prevState]?.[state] ?? 0
          );
          const prob = viterbi[t - 1][prev] + transP + emitP;
          if (prob > bestProb) {
            bestProb = prob;
            bestPrev = prev;
          }
        }

        viterbi[t][s] = bestProb;
        backptr[t][s] = bestPrev;
      }
    }

    // Find best final state
    let bestFinalProb = -Infinity;
    let bestFinalState = 0;
    for (let s = 0; s < S; s++) {
      if (viterbi[T - 1][s] > bestFinalProb) {
        bestFinalProb = viterbi[T - 1][s];
        bestFinalState = s;
      }
    }

    // Backtrack to find path
    const path: string[] = new Array(T);
    path[T - 1] = this.states[bestFinalState];
    let cur = bestFinalState;
    for (let t = T - 1; t > 0; t--) {
      cur = backptr[t][cur];
      path[t - 1] = this.states[cur];
    }

    return {
      path,
      probability: Math.exp(bestFinalProb),
    };
  }
}
