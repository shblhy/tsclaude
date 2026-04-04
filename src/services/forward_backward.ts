/**
 * Forward-Backward algorithm for Hidden Markov Models.
 * Computes state posteriors P(s_t | obs) and transition posteriors P(s_t, s_{t+1} | obs)
 * using scaled forward/backward passes for numerical stability.
 */
export class ForwardBackward {
  private readonly N: number; // number of states

  constructor(
    private readonly pi: number[],   // initial state distribution [N]
    private readonly A: number[][],  // transition matrix [N x N]
    private readonly B: number[][]   // emission matrix [N x M]
  ) {
    this.N = pi.length;
  }

  /** Scaled forward pass. Returns alphaHat [T x N] and scale factors [T]. */
  private forward(obs: number[]): { alpha: number[][]; scale: number[] } {
    const T = obs.length;
    const N = this.N;
    const alpha: number[][] = Array.from({ length: T }, () => new Array(N).fill(0));
    const scale: number[] = new Array(T).fill(0);

    for (let i = 0; i < N; i++) alpha[0][i] = this.pi[i] * this.B[i][obs[0]];
    scale[0] = alpha[0].reduce((a, b) => a + b, 0);
    if (scale[0] > 0) for (let i = 0; i < N; i++) alpha[0][i] /= scale[0];

    for (let t = 1; t < T; t++) {
      for (let j = 0; j < N; j++) {
        let s = 0;
        for (let i = 0; i < N; i++) s += alpha[t - 1][i] * this.A[i][j];
        alpha[t][j] = s * this.B[j][obs[t]];
      }
      scale[t] = alpha[t].reduce((a, b) => a + b, 0);
      if (scale[t] > 0) for (let j = 0; j < N; j++) alpha[t][j] /= scale[t];
    }
    return { alpha, scale };
  }

  /** Scaled backward pass using provided scale factors. Returns betaHat [T x N]. */
  private backward(obs: number[], scale: number[]): number[][] {
    const T = obs.length;
    const N = this.N;
    const beta: number[][] = Array.from({ length: T }, () => new Array(N).fill(0));
    for (let i = 0; i < N; i++) beta[T - 1][i] = 1;

    for (let t = T - 2; t >= 0; t--) {
      for (let i = 0; i < N; i++) {
        let s = 0;
        for (let j = 0; j < N; j++) s += this.A[i][j] * this.B[j][obs[t + 1]] * beta[t + 1][j];
        beta[t][i] = s;
      }
      const sc = scale[t + 1];
      if (sc > 0) for (let i = 0; i < N; i++) beta[t][i] /= sc;
    }
    return beta;
  }

  /** Log-likelihood of observation sequence. */
  logLikelihood(obs: number[]): number {
    const { scale } = this.forward(obs);
    return scale.reduce((sum, c) => sum + Math.log(c + 1e-300), 0);
  }

  /** Posterior state probabilities gamma[t][i] = P(state=i at t | obs). */
  posteriors(obs: number[]): number[][] {
    const { alpha, scale } = this.forward(obs);
    const beta = this.backward(obs, scale);
    const T = obs.length;
    const N = this.N;
    return Array.from({ length: T }, (_, t) => {
      const row = Array.from({ length: N }, (_, i) => alpha[t][i] * beta[t][i]);
      const sum = row.reduce((a, b) => a + b, 0);
      return sum > 0 ? row.map(v => v / sum) : row;
    });
  }

  /** Transition posteriors xi[t][i][j] = P(state=i at t, state=j at t+1 | obs). */
  transitionPosteriors(obs: number[]): number[][][] {
    const { alpha, scale } = this.forward(obs);
    const beta = this.backward(obs, scale);
    const T = obs.length;
    const N = this.N;
    return Array.from({ length: T - 1 }, (_, t) => {
      const mat = Array.from({ length: N }, () => new Array(N).fill(0));
      let total = 0;
      for (let i = 0; i < N; i++)
        for (let j = 0; j < N; j++) {
          mat[i][j] = alpha[t][i] * this.A[i][j] * this.B[j][obs[t + 1]] * beta[t + 1][j];
          total += mat[i][j];
        }
      if (total > 0)
        for (let i = 0; i < N; i++)
          for (let j = 0; j < N; j++) mat[i][j] /= total;
      return mat;
    });
  }
}
