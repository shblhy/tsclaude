/**
 * StreamingToolExecutor - 流式工具执行器
 *
 * 对应 Claude Code 的 StreamingToolExecutor
 * 支持并行工具调用和事件流式传输
 */

export type ToolFunction = (input: any) => Promise<any>;

export interface ExecutionMetrics {
  totalExecutions: number;
  totalErrors: number;
  averageExecutionTime: number;
}

export class StreamingToolExecutor {
  private tools = new Map<string, ToolFunction>();
  private listeners = new Map<string, Function[]>();
  private metrics = {
    totalExecutions: 0,
    totalErrors: 0,
    totalTime: 0
  };

  /**
   * 注册工具
   */
  registerTool(name: string, fn: ToolFunction): void {
    this.tools.set(name, fn);
  }

  /**
   * 执行工具
   */
  async execute(toolName: string, input: any): Promise<any> {
    const tool = this.tools.get(toolName);
    if (!tool) {
      throw new Error(`Tool ${toolName} not registered`);
    }

    this.emit('start', toolName, input);

    const startTime = Date.now();
    try {
      const result = await tool(input);
      const duration = Date.now() - startTime;

      this.metrics.totalExecutions++;
      this.metrics.totalTime += duration;

      this.emit('complete', toolName, result);
      return result;
    } catch (error) {
      this.metrics.totalErrors++;
      this.emit('error', toolName, error);
      throw error;
    }
  }

  /**
   * 监听事件
   */
  on(event: string, listener: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(listener);
  }

  /**
   * 触发事件
   */
  private emit(event: string, ...args: any[]): void {
    const listeners = this.listeners.get(event);
    if (listeners) {
      for (const listener of listeners) {
        listener(...args);
      }
    }
  }

  /**
   * 获取执行指标
   */
  getMetrics(): ExecutionMetrics {
    return {
      totalExecutions: this.metrics.totalExecutions,
      totalErrors: this.metrics.totalErrors,
      averageExecutionTime: this.metrics.totalExecutions > 0
        ? this.metrics.totalTime / this.metrics.totalExecutions
        : 0
    };
  }

  /**
   * 重置指标
   */
  resetMetrics(): void {
    this.metrics = {
      totalExecutions: 0,
      totalErrors: 0,
      totalTime: 0
    };
  }
}
