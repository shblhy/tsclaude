/**
 * ToolExecutionProgressBar - 工具执行进度显示
 *
 * 在终端中显示并发工具执行的实时进度状态
 * 对应 Claude Code 中工具运行时的 UI 反馈组件
 */

export interface ProgressBarOptions {
  terminalWidth?: number;
}

interface RunningTool {
  id: string;
  toolName: string;
  input: string;
  startedAt: number;
}

export interface CompletedTool {
  id: string;
  toolName: string;
  input: string;
  success: boolean;
  durationMs: number;
}

export class ToolExecutionProgressBar {
  private readonly terminalWidth: number;
  private running = new Map<string, RunningTool>();
  private completed: CompletedTool[] = [];

  constructor(options: ProgressBarOptions = {}) {
    this.terminalWidth = options.terminalWidth ?? 80;
  }

  startTool(id: string, toolName: string, input: string): void {
    this.running.set(id, { id, toolName, input, startedAt: Date.now() });
  }

  completeTool(id: string, success: boolean): void {
    const tool = this.running.get(id);
    if (!tool) return;
    this.running.delete(id);
    this.completed.push({
      id,
      toolName: tool.toolName,
      input: tool.input,
      success,
      durationMs: Date.now() - tool.startedAt,
    });
  }

  getRunningCount(): number {
    return this.running.size;
  }

  render(): string {
    if (this.running.size === 0) return '';

    const maxWidth = this.terminalWidth;
    const lines: string[] = [];

    for (const tool of this.running.values()) {
      const elapsed = ((Date.now() - tool.startedAt) / 1000).toFixed(1);
      const base = `[...] ${tool.toolName}(${tool.input}) ${elapsed}s`;
      const line = base.length > maxWidth ? base.slice(0, maxWidth - 1) : base;
      lines.push(line);
    }

    return lines.join('\n');
  }

  getCompletedTools(): CompletedTool[] {
    return [...this.completed];
  }

  reset(): void {
    this.running.clear();
    this.completed = [];
  }
}
