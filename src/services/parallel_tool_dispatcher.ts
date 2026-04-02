/**
 * 并行工具调度器
 *
 * 对应 Claude Code 的 isConcurrencySafe() 并行调度机制
 *
 * 功能：
 * 1. 接收一批工具调用请求
 * 2. 将 isConcurrencySafe=true 的工具分组并行执行
 * 3. isConcurrencySafe=false 的工具串行执行（阻止并行）
 * 4. 保留原始调用顺序返回结果
 * 5. 捕获单个工具错误，不影响其他工具执行
 * 6. 提供调度统计信息
 *
 * 调度策略：
 * - 遇到不可并发工具 → 先等待前面的并发组完成，再串行执行此工具
 * - 连续的可并发工具 → 分入同一并发组，Promise.all 执行
 */

/** 工具调用请求 */
export interface ToolInvocation {
  /** 唯一 ID（对应 LLM 返回的 tool_use.id） */
  id: string;
  /** 工具名称 */
  toolName: string;
  /** 工具输入参数 */
  input: Record<string, unknown>;
  /** 是否可以与其他工具并行执行 */
  isConcurrencySafe: boolean;
  /** 实际执行函数 */
  execute: () => Promise<{ content: string; isError: boolean }>;
}

/** 单个工具调用的结果 */
export interface DispatchResult {
  /** 对应的调用 ID */
  id: string;
  /** 工具名称 */
  toolName: string;
  /** 执行结果 */
  result: { content: string; isError: boolean };
}

/** 调度统计 */
export interface DispatchStats {
  /** 本轮总调用数 */
  totalInvocations: number;
  /** 并行执行的组数 */
  parallelGroups: number;
  /** 串行执行的工具数 */
  serialCount: number;
}

/**
 * 将调用列表分割成执行批次（并发组/串行单个）
 * 遇到非并发工具时，独立为一个批次
 */
function groupInvocations(
  invocations: ToolInvocation[],
): ToolInvocation[][] {
  const groups: ToolInvocation[][] = [];
  let currentGroup: ToolInvocation[] = [];

  for (const inv of invocations) {
    if (!inv.isConcurrencySafe) {
      // 先保存前面积累的并发组
      if (currentGroup.length > 0) {
        groups.push(currentGroup);
        currentGroup = [];
      }
      // 非并发工具独立成组（串行执行）
      groups.push([inv]);
    } else {
      currentGroup.push(inv);
    }
  }

  // 提交最后一组
  if (currentGroup.length > 0) {
    groups.push(currentGroup);
  }

  return groups;
}

/**
 * 并行工具调度器
 *
 * 用法：
 * ```ts
 * const dispatcher = new ParallelToolDispatcher();
 * const results = await dispatcher.dispatch(toolInvocations);
 * ```
 */
export class ParallelToolDispatcher {
  private _totalInvocations = 0;
  private _parallelGroups = 0;
  private _serialCount = 0;

  /**
   * 调度执行一批工具调用
   *
   * @param invocations 工具调用请求列表
   * @returns 按原始顺序排列的结果列表
   */
  async dispatch(invocations: ToolInvocation[]): Promise<DispatchResult[]> {
    if (invocations.length === 0) return [];

    this._totalInvocations += invocations.length;

    // 建立 id → 结果 映射（保证顺序）
    const resultMap = new Map<string, DispatchResult>();

    // 分组
    const groups = groupInvocations(invocations);

    for (const group of groups) {
      if (group.length === 1 && !group[0]!.isConcurrencySafe) {
        // 串行执行
        this._serialCount++;
        const inv = group[0]!;
        const result = await this._executeOne(inv);
        resultMap.set(inv.id, result);
      } else {
        // 并行执行
        this._parallelGroups++;
        const promises = group.map(inv => this._executeOne(inv));
        const results = await Promise.all(promises);
        for (const result of results) {
          resultMap.set(result.id, result);
        }
      }
    }

    // 按原始顺序返回
    return invocations.map(inv => resultMap.get(inv.id)!);
  }

  /**
   * 执行单个工具调用，捕获错误
   */
  private async _executeOne(inv: ToolInvocation): Promise<DispatchResult> {
    try {
      const result = await inv.execute();
      return { id: inv.id, toolName: inv.toolName, result };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      return {
        id: inv.id,
        toolName: inv.toolName,
        result: { content: `工具执行错误: ${message}`, isError: true },
      };
    }
  }

  /**
   * 获取调度统计信息
   */
  getStats(): DispatchStats {
    return {
      totalInvocations: this._totalInvocations,
      parallelGroups: this._parallelGroups,
      serialCount: this._serialCount,
    };
  }

  /**
   * 重置统计信息
   */
  resetStats(): void {
    this._totalInvocations = 0;
    this._parallelGroups = 0;
    this._serialCount = 0;
  }
}
