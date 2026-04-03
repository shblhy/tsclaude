/**
 * 第3层：服务层 - 工具执行追踪器
 *
 * 追踪工具调用的执行上下文：
 * - 哪些工具正在执行
 * - 执行的输入参数
 * - 执行开始时间
 * - 执行状态
 */

export interface ExecutionDetails {
  id: string;
  toolName: string;
  input: Record<string, unknown>;
  startTime: number;
}

export class ToolExecutionTracker {
  private executions = new Map<string, ExecutionDetails>();
  private nextId = 1;

  startExecution(toolName: string, input: Record<string, unknown>): string {
    const id = `exec_${this.nextId++}`;
    this.executions.set(id, {
      id,
      toolName,
      input,
      startTime: Date.now(),
    });
    return id;
  }

  endExecution(id: string, isError: boolean): void {
    this.executions.delete(id);
  }

  isExecuting(id: string): boolean {
    return this.executions.has(id);
  }

  getCurrentTool(id: string): string | null {
    return this.executions.get(id)?.toolName ?? null;
  }

  getActiveCount(): number {
    return this.executions.size;
  }

  getExecutionDetails(id: string): ExecutionDetails | null {
    const details = this.executions.get(id);
    return details ? { ...details } : null;
  }

  getActiveExecutions(): ExecutionDetails[] {
    return Array.from(this.executions.values()).map(d => ({ ...d }));
  }
}
