/**
 * 第3层：服务层 - 工具执行计划构建器
 *
 * 对应 Claude Code 的 StreamingToolExecutor 中的并发调度决策
 * 分析工具调用列表，构建最优执行计划（串行 vs 并行）
 */

export enum ExecutionStrategy {
  SEQUENTIAL = "sequential",
  PARALLEL = "parallel",
}

export interface ToolCall {
  id: string;
  name: string;
  input: unknown;
}

export interface ExecutionStep {
  strategy: ExecutionStrategy;
  calls: ToolCall[];
}

export interface ExecutionPlan {
  steps: ExecutionStep[];
  totalCallCount: number;
  stepCount: number;
  isFullyParallel: boolean;
  describe(): string;
}

export interface PlanBuilderOptions {
  concurrentSafeTools?: Set<string>;
}

export class ToolExecutionPlanBuilder {
  private concurrentSafeTools: Set<string>;

  constructor(options: PlanBuilderOptions = {}) {
    this.concurrentSafeTools = options.concurrentSafeTools ?? new Set();
  }

  build(calls: ToolCall[]): ExecutionPlan {
    const steps: ExecutionStep[] = [];
    let i = 0;

    while (i < calls.length) {
      const call = calls[i];
      if (this.concurrentSafeTools.has(call.name)) {
        // Collect consecutive concurrent-safe calls
        const parallelGroup: ToolCall[] = [];
        while (i < calls.length && this.concurrentSafeTools.has(calls[i].name)) {
          parallelGroup.push(calls[i]);
          i++;
        }
        if (parallelGroup.length === 1) {
          steps.push({ strategy: ExecutionStrategy.SEQUENTIAL, calls: parallelGroup });
        } else {
          steps.push({ strategy: ExecutionStrategy.PARALLEL, calls: parallelGroup });
        }
      } else {
        steps.push({ strategy: ExecutionStrategy.SEQUENTIAL, calls: [call] });
        i++;
      }
    }

    const totalCallCount = calls.length;
    const stepCount = steps.length;
    const isFullyParallel = steps.length === 1 && steps[0]?.strategy === ExecutionStrategy.PARALLEL;

    const describe = () => {
      if (steps.length === 0) return "empty plan";
      const parts = steps.map((s) =>
        s.strategy === ExecutionStrategy.PARALLEL
          ? `parallel(${s.calls.map((c) => c.name).join(",")})`
          : `sequential(${s.calls[0]?.name})`
      );
      return parts.join(" -> ");
    };

    return { steps, totalCallCount, stepCount, isFullyParallel, describe };
  }
}
