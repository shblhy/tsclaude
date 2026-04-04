/**
 * PipelineStageRunner - 管道阶段运行器
 *
 * 实现管道模式（Pipeline Pattern）。
 * 将数据依次通过多个命名阶段处理，支持动态增删阶段。
 */

type StageHandler<T> = (value: T) => Promise<T>;

interface Stage<T> {
  name: string;
  handler: StageHandler<T>;
}

export class PipelineStageRunner<T> {
  private stages: Stage<T>[] = [];

  /** 追加处理阶段 */
  addStage(name: string, handler: StageHandler<T>): this {
    this.stages.push({ name, handler });
    return this;
  }

  /** 移除指定名称的阶段 */
  removeStage(name: string): void {
    this.stages = this.stages.filter(s => s.name !== name);
  }

  /** 依次执行所有阶段，返回最终值 */
  async run(input: T): Promise<T> {
    let value = input;
    for (const stage of this.stages) {
      value = await stage.handler(value);
    }
    return value;
  }

  /** 获取各阶段名称列表 */
  getStageNames(): string[] {
    return this.stages.map(s => s.name);
  }

  /** 获取阶段数量 */
  size(): number {
    return this.stages.length;
  }
}
