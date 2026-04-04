export interface GDOptions {
  learningRate: number;
  maxIterations: number;
  tolerance: number;
  momentum?: number;  // 0 = no momentum, 0.9 = typical momentum
}

export interface GDResult {
  params: number[];
  loss: number;
  iterations: number;
  converged: boolean;
}

/**
 * Gradient Descent optimizer with optional momentum (heavy ball method).
 * Supports arbitrary differentiable functions via user-supplied gradient.
 */
export class GradientDescent {
  private readonly momentum: number;

  constructor(private readonly opts: GDOptions) {
    this.momentum = opts.momentum ?? 0;
  }

  minimize(
    initialParams: number[],
    lossFunc: (params: number[]) => number,
    gradFunc: (params: number[]) => number[]
  ): GDResult {
    let params = [...initialParams];
    const velocity = new Array(params.length).fill(0);
    let iter = 0;
    let converged = false;
    const lr = this.opts.learningRate;

    for (iter = 0; iter < this.opts.maxIterations; iter++) {
      const grad = gradFunc(params);
      let maxGrad = 0;

      for (let i = 0; i < params.length; i++) {
        velocity[i] = this.momentum * velocity[i] - lr * grad[i];
        params[i] += velocity[i];
        maxGrad = Math.max(maxGrad, Math.abs(grad[i]));
      }

      if (maxGrad < this.opts.tolerance) {
        iter++;
        converged = true;
        break;
      }
    }

    return { params, loss: lossFunc(params), iterations: iter, converged };
  }
}
