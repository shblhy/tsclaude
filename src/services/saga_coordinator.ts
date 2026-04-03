/**
 * SagaCoordinator - Saga 模式协调器
 *
 * 协调分布式事务中的一系列步骤，每个步骤有对应的补偿操作。
 * 当某步骤失败时，依次执行之前成功步骤的补偿（回滚）。
 */

export interface SagaStep<T = void> {
  name: string;
  execute: (context: Record<string, unknown>) => T | Promise<T>;
  compensate?: (context: Record<string, unknown>) => void | Promise<void>;
}

export type SagaStatus = 'idle' | 'running' | 'completed' | 'compensating' | 'failed';

export interface SagaResult {
  status: 'completed' | 'compensated';
  completedSteps: string[];
  failedStep?: string;
  error?: Error;
}

export class SagaCoordinator {
  private steps: SagaStep[] = [];
  private status: SagaStatus = 'idle';

  /** 添加事务步骤 */
  addStep(step: SagaStep): this {
    this.steps.push(step);
    return this;
  }

  /** 执行所有步骤，失败时自动补偿 */
  async execute(context: Record<string, unknown> = {}): Promise<SagaResult> {
    this.status = 'running';
    const completedSteps: SagaStep[] = [];

    for (const step of this.steps) {
      try {
        await step.execute(context);
        completedSteps.push(step);
      } catch (err) {
        this.status = 'compensating';
        // 反向补偿已完成的步骤
        for (const completed of [...completedSteps].reverse()) {
          if (completed.compensate) {
            try { await completed.compensate(context); } catch (_) { /* ignore */ }
          }
        }
        this.status = 'failed';
        return {
          status: 'compensated',
          completedSteps: completedSteps.map(s => s.name),
          failedStep: step.name,
          error: err instanceof Error ? err : new Error(String(err)),
        };
      }
    }

    this.status = 'completed';
    return {
      status: 'completed',
      completedSteps: completedSteps.map(s => s.name),
    };
  }

  /** 获取当前执行状态 */
  getStatus(): SagaStatus {
    return this.status;
  }
}
