/**
 * PipelineBuilder
 *
 * 对应 Claude Code 请求处理管道能力的流水线构建器。
 * 通过链式调用组合多个同步或异步转换步骤，构建可复用的处理管道。
 */

type Step<I, O> = (input: I) => O | Promise<O>;

export class PipelineBuilder<TInput, TOutput = TInput> {
  private readonly steps: Step<any, any>[];

  constructor(steps: Step<any, any>[] = []) {
    this.steps = steps;
  }

  /** 添加转换步骤，返回新的 PipelineBuilder */
  pipe<TNext>(step: Step<TOutput, TNext>): PipelineBuilder<TInput, TNext> {
    return new PipelineBuilder<TInput, TNext>([...this.steps, step]);
  }

  /** 构建管道函数 */
  build(): (input: TInput) => Promise<TOutput> {
    const steps = [...this.steps];
    return async (input: TInput): Promise<TOutput> => {
      let current: any = input;
      for (const step of steps) {
        current = await step(current);
      }
      return current as TOutput;
    };
  }
}
