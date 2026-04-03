/**
 * 第3层：业务逻辑层 - 工具并发安全控制器
 *
 * 对应 Claude Code 的 StreamingToolExecutor 内部并发调度逻辑。
 * 核心设计：
 *   - isConcurrencySafe: true  → 工具可与其他安全工具并行执行
 *   - isConcurrencySafe: false → 工具需要独占执行（如 Bash、Write）
 *
 * 调度规则：
 *   1. 将工具列表分批（batch），每批内的工具并行执行
 *   2. 批次之间顺序执行（前批完成后再启动下批）
 *   3. 不安全工具独占一个批次
 *   4. 安全工具聚合进同一批次（最多 maxParallelism 个）
 */

/** 工具并发属性描述 */
export interface ToolDescriptor {
  name: string;
  isConcurrencySafe: boolean;
  isReadOnly: boolean;
}

/** 调度决策：一个批次 */
export interface ScheduleDecision {
  tools: ToolDescriptor[];
  /** true = 批次内工具可并行 */
  parallel: boolean;
}

export interface ControllerOptions {
  maxParallelism?: number;
}

export class ToolConcurrencyController {
  readonly maxParallelism: number;

  constructor(opts: ControllerOptions = {}) {
    this.maxParallelism = opts.maxParallelism ?? 10;
  }

  /**
   * 判断一组工具是否可以全部并发执行。
   * 当且仅当所有工具的 isConcurrencySafe 都为 true 时返回 true。
   */
  canRunConcurrently(tools: ToolDescriptor[]): boolean {
    if (tools.length <= 1) return true;
    return tools.every(t => t.isConcurrencySafe);
  }

  /**
   * 将工具列表分割为调度批次：
   * - 安全工具聚合进同一批（最多 maxParallelism 个）
   * - 不安全工具各自独占一批
   */
  schedule(tools: ToolDescriptor[]): ScheduleDecision[] {
    const batches: ScheduleDecision[] = [];
    let safeBatch: ToolDescriptor[] = [];

    const flushSafe = () => {
      if (safeBatch.length > 0) {
        batches.push({ tools: [...safeBatch], parallel: true });
        safeBatch = [];
      }
    };

    for (const tool of tools) {
      if (this.isExclusiveTool(tool)) {
        flushSafe();
        batches.push({ tools: [tool], parallel: false });
      } else {
        safeBatch.push(tool);
        if (safeBatch.length >= this.maxParallelism) {
          flushSafe();
        }
      }
    }

    flushSafe();
    return batches;
  }

  /** 判断工具是否需要独占执行（即不并发安全） */
  isExclusiveTool(tool: ToolDescriptor): boolean {
    return !tool.isConcurrencySafe;
  }
}
