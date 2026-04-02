/**
 * 第3层：业务逻辑层 - 流式工具执行器
 *
 * 对应 Claude Code 的 StreamingToolExecutor.ts
 *
 * 核心职责：
 * - 并发调度：并发安全工具可并行执行，非并发工具独占执行
 * - 有序返回：结果按工具添加顺序缓冲并返回
 * - 错误隔离：Bash 工具错误时中止兄弟进程
 * - 流式输出：通过 AsyncGenerator 边执行边返回
 */
import type { Tool, ToolResult } from '../tools/base.js';

/** 工具调用块（对应 API 返回的 tool_use block） */
export interface ToolUseBlock {
  id: string;
  name: string;
  input: Record<string, unknown>;
}

/** 工具执行结果（包含 tool_use_id） */
export interface ToolExecutionResult extends ToolResult {
  toolUseId: string;
}

/** 工具状态 */
type ToolStatus = 'queued' | 'executing' | 'completed' | 'yielded';

/** 跟踪的工具 */
interface TrackedTool {
  id: string;
  block: ToolUseBlock;
  status: ToolStatus;
  isConcurrencySafe: boolean;
  promise?: Promise<ToolResult>;
  result?: ToolResult;
}

/**
 * 流式工具执行器
 *
 * 并发策略：
 * - 并发安全工具（Read/Glob/Grep）可与其他并发安全工具并行
 * - 非并发工具（Bash/Edit）必须独占执行
 * - 结果按添加顺序缓冲，确保有序返回
 */
export class StreamingToolExecutor {
  private tools: TrackedTool[] = [];
  private aborted = false;
  private siblingAbortController = new AbortController();

  constructor(private readonly toolRegistry: Map<string, Tool>) {}

  /**
   * 添加工具到执行队列
   * 如果条件允许，立即开始执行
   */
  addTool(block: ToolUseBlock): void {
    const tool = this.toolRegistry.get(block.name);

    // 工具不存在
    if (!tool) {
      this.tools.push({
        id: block.id,
        block,
        status: 'completed',
        isConcurrencySafe: true,
        result: {
          content: `<tool_use_error>Error: No such tool available: ${block.name}</tool_use_error>`,
          isError: true,
        },
      });
      return;
    }

    // 检查是否并发安全
    const isConcurrencySafe = tool.isConcurrencySafe ? tool.isConcurrencySafe() : false;

    this.tools.push({
      id: block.id,
      block,
      status: 'queued',
      isConcurrencySafe,
    });

    // 尝试启动执行
    void this.processQueue();
  }

  /**
   * 获取所有结果（按顺序）
   * 通过 AsyncGenerator 流式返回
   */
  async *getResults(): AsyncGenerator<ToolExecutionResult> {
    let nextIndex = 0;

    while (nextIndex < this.tools.length) {
      const tool = this.tools[nextIndex];

      // 等待当前工具完成
      while (tool.status !== 'completed') {
        await this.waitForNext();
      }

      // 返回结果
      yield {
        ...tool.result!,
        toolUseId: tool.id,
      };

      tool.status = 'yielded';
      nextIndex++;
    }
  }

  /**
   * 处理队列，启动可执行的工具
   */
  private async processQueue(): Promise<void> {
    for (const tool of this.tools) {
      if (tool.status !== 'queued') continue;

      if (this.canExecuteTool(tool.isConcurrencySafe)) {
        await this.executeTool(tool);
      } else {
        // 非并发工具需要等待，停止处理
        if (!tool.isConcurrencySafe) break;
      }
    }
  }

  /**
   * 检查工具是否可以执行
   */
  private canExecuteTool(isConcurrencySafe: boolean): boolean {
    const executing = this.tools.filter(t => t.status === 'executing');

    // 没有正在执行的工具
    if (executing.length === 0) return true;

    // 当前工具并发安全 && 所有执行中的工具都并发安全
    return isConcurrencySafe && executing.every(t => t.isConcurrencySafe);
  }

  /**
   * 执行单个工具
   */
  private async executeTool(tracked: TrackedTool): Promise<void> {
    tracked.status = 'executing';

    const tool = this.toolRegistry.get(tracked.block.name)!;

    // 启动异步执行
    tracked.promise = (async () => {
      try {
        // 检查是否已中止
        if (this.aborted || this.siblingAbortController.signal.aborted) {
          return { content: '工具执行已中止', isError: true };
        }

        const result = await tool.execute(tracked.block.input);

        // 如果是 Bash 或 MockBash 工具且出错，中止兄弟进程
        if (result.isError && (tracked.block.name === 'Bash' || tracked.block.name === 'MockBash')) {
          this.siblingAbortController.abort();
        }

        return result;
      } catch (error: any) {
        return { content: `执行错误: ${error.message}`, isError: true };
      }
    })();

    // 等待完成
    tracked.result = await tracked.promise;
    tracked.status = 'completed';

    // 继续处理队列
    void this.processQueue();
  }

  /**
   * 等待下一个工具完成
   */
  private async waitForNext(): Promise<void> {
    const executing = this.tools.filter(t => t.status === 'executing');
    if (executing.length === 0) {
      // 没有执行中的工具，等待一小段时间
      await new Promise(r => setTimeout(r, 10));
      return;
    }

    // 等待任意一个完成
    await Promise.race(executing.map(t => t.promise!));
  }

  /**
   * 中止所有工具
   */
  abort(): void {
    this.aborted = true;
    this.siblingAbortController.abort();
  }
}
