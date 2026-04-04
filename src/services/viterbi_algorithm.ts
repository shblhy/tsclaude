// Viterbi algorithm: most probable hidden state sequence in HMM; O(T*N^2)
// All probabilities in log-space to avoid underflow

export interface ViterbiResult {
  path: number[];
  logProb: number;
}

export function viterbi(
  observations: number[],
  logInitial: number[],        // log P(state)
  logTransition: number[][],   // log P(next | current)
  logEmission: number[][]      // log P(obs | state)
): ViterbiResult {
  const T = observations.length;
  const N = logInitial.length;

  const dp: number[][] = Array.from({ length: T }, () => new Array(N).fill(-Infinity));
  const bp: number[][] = Array.from({ length: T }, () => new Array(N).fill(0));

  // Initialize
  for (let s = 0; s < N; s++) {
    dp[0][s] = logInitial[s] + logEmission[s][observations[0]];
  }

  // Recurse
  for (let t = 1; t < T; t++) {
    for (let s = 0; s < N; s++) {
      let best = -Infinity, bestPrev = 0;
      for (let prev = 0; prev < N; prev++) {
        const score = dp[t-1][prev] + logTransition[prev][s];
        if (score > best) { best = score; bestPrev = prev; }
      }
      dp[t][s] = best + logEmission[s][observations[t]];
      bp[t][s] = bestPrev;
    }
  }

  // Backtrack
  let best = -Infinity, lastState = 0;
  for (let s = 0; s < N; s++) {
    if (dp[T-1][s] > best) { best = dp[T-1][s]; lastState = s; }
  }

  const path = new Array(T);
  path[T-1] = lastState;
  for (let t = T-1; t > 0; t--) path[t-1] = bp[t][path[t]];

  return { path, logProb: best };
}
