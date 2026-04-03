/**
 * 第1层：基础设施层 - Saga
 *
 * 核心职责：
 * - Saga 模式实现
 * - 分布式事务协调
 * - 补偿机制
 */

type Step = {
  action: () => Promise<void>;
  compensation: () => Promise<void>;
};

export class Saga {
  private steps: Step[] = [];
  private executed: Step[] = [];

  addStep(action: () => Promise<void>, compensation: () => Promise<void>): void {
    this.steps.push({ action, compensation });
  }

  async execute(): Promise<void> {
    try {
      for (const step of this.steps) {
        await step.action();
        this.executed.push(step);
      }
    } catch (err) {
      await this.compensate();
      throw err;
    }
  }

  private async compensate(): Promise<void> {
    for (const step of this.executed.reverse()) {
      await step.compensation();
    }
    this.executed = [];
  }
}
