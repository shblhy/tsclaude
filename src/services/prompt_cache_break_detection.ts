/**
 * Prompt Cache 断点检测器
 *
 * 对应 Claude Code 的 services/api/promptCacheBreakDetection.ts
 *
 * 功能：
 * 1. 记录每轮 API 调用前的 Prompt 状态快照（系统提示、工具列表、模型）
 * 2. 收到 API 响应后，比对 cache_read_input_tokens 是否出现明显下降
 * 3. 若下降 >5%（且超过最小阈值），说明缓存断点发生，诊断变更原因并输出警告
 *
 * 简化版本（不依赖 Claude Code 私有类型/日志）：
 * - 以字符串哈希替代完整序列化比对
 * - 支持 notifyCompaction / resetAll 接口
 */

/** 调用前提交的 Prompt 快照 */
export interface PromptSnapshot {
  /** 模型 ID */
  model: string;
  /** 系统提示文本（合并后） */
  systemPrompt: string;
  /** 当前工具名列表（已排序） */
  toolNames: string[];
  /** 调用来源（repl_main_thread / agent:custom 等） */
  source: string;
}

/** 缓存断点检测结果 */
export interface CacheBreakResult {
  /** 断点原因描述 */
  reason: string;
  /** 上一轮 cache read tokens */
  prevCacheReadTokens: number;
  /** 当前轮 cache read tokens */
  curCacheReadTokens: number;
  /** token 下降量 */
  tokenDrop: number;
}

/** 按 source 保存的跟踪状态 */
interface TrackingState {
  /** 上一轮 snapshot 哈希 */
  systemHash: number;
  toolsHash: number;
  model: string;
  toolNames: string[];
  /** 上一轮 cache read tokens（null = 未初始化） */
  prevCacheReadTokens: number | null;
  /** 当前待检测的 pending 变更信息 */
  pendingChanges: PendingChanges | null;
  callCount: number;
}

interface PendingChanges {
  systemPromptChanged: boolean;
  toolsChanged: boolean;
  modelChanged: boolean;
  addedTools: string[];
  removedTools: string[];
  prevModel: string;
  newModel: string;
}

/** cache read 需下降超过此比例才触发断点（5%） */
const CACHE_BREAK_THRESHOLD = 0.05;
/** 最小绝对下降量（避免小波动误报） */
const MIN_CACHE_DROP_TOKENS = 2_000;

/** 简单 djb2 哈希，用于文本内容比对 */
function djb2Hash(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
    hash = hash >>> 0; // 转无符号 32 位
  }
  return hash;
}

/**
 * Prompt Cache 断点检测器
 *
 * 用法：
 * 1. API 调用前：detector.recordSnapshot(snapshot)
 * 2. API 响应后：detector.checkCacheBreak(source, cacheReadTokens, cacheCreationTokens)
 */
export class PromptCacheBreakDetector {
  private states = new Map<string, TrackingState>();
  /** 最大跟踪 source 数，防止无限增长 */
  private readonly MAX_SOURCES = 10;

  /**
   * 记录本轮调用前的 Prompt 快照，检测与上轮的差异。
   * 应在发起 API 调用前调用。
   */
  recordSnapshot(snap: PromptSnapshot): void {
    const { model, systemPrompt, toolNames, source } = snap;
    const systemHash = djb2Hash(systemPrompt);
    const sortedTools = [...toolNames].sort();
    const toolsHash = djb2Hash(sortedTools.join(','));

    const prev = this.states.get(source);
    if (!prev) {
      // 首次调用：初始化状态，不设 pending
      if (this.states.size >= this.MAX_SOURCES) {
        // 驱逐最旧的 source
        const oldest = this.states.keys().next().value;
        if (oldest !== undefined) this.states.delete(oldest);
      }
      this.states.set(source, {
        systemHash,
        toolsHash,
        model,
        toolNames: sortedTools,
        prevCacheReadTokens: null,
        pendingChanges: null,
        callCount: 1,
      });
      return;
    }

    prev.callCount++;

    const systemPromptChanged = systemHash !== prev.systemHash;
    const toolsChanged = toolsHash !== prev.toolsHash;
    const modelChanged = model !== prev.model;

    if (systemPromptChanged || toolsChanged || modelChanged) {
      const prevToolSet = new Set(prev.toolNames);
      const newToolSet = new Set(sortedTools);
      const addedTools = sortedTools.filter(t => !prevToolSet.has(t));
      const removedTools = prev.toolNames.filter(t => !newToolSet.has(t));
      prev.pendingChanges = {
        systemPromptChanged,
        toolsChanged,
        modelChanged,
        addedTools,
        removedTools,
        prevModel: prev.model,
        newModel: model,
      };
    } else {
      prev.pendingChanges = null;
    }

    // 更新哈希为最新值
    prev.systemHash = systemHash;
    prev.toolsHash = toolsHash;
    prev.model = model;
    prev.toolNames = sortedTools;
  }

  /**
   * 检查本轮 API 响应的 cache read tokens 是否出现断点。
   * 应在收到 API 响应后调用。
   *
   * @returns CacheBreakResult 若发生断点，null 若正常
   */
  checkCacheBreak(
    source: string,
    cacheReadTokens: number,
    _cacheCreationTokens: number,
  ): CacheBreakResult | null {
    const state = this.states.get(source);
    if (!state) return null;

    const prev = state.prevCacheReadTokens;
    // 更新基准值（放在判断之前，确保即使跳过也更新）
    state.prevCacheReadTokens = cacheReadTokens;

    // 首轮调用：无历史数据，建立基准
    if (prev === null) {
      state.pendingChanges = null;
      return null;
    }

    // 检测是否发生缓存断点：cache read 下降超过阈值
    const tokenDrop = prev - cacheReadTokens;
    const dropRatio = prev > 0 ? tokenDrop / prev : 0;

    if (dropRatio <= CACHE_BREAK_THRESHOLD || tokenDrop < MIN_CACHE_DROP_TOKENS) {
      // 无断点
      state.pendingChanges = null;
      return null;
    }

    // 断点发生，诊断原因
    const changes = state.pendingChanges;
    const parts: string[] = [];

    if (changes) {
      if (changes.modelChanged) {
        parts.push(`模型切换 (${changes.prevModel} → ${changes.newModel})`);
      }
      if (changes.systemPromptChanged) {
        parts.push('系统提示变更');
      }
      if (changes.toolsChanged) {
        const added = changes.addedTools.length;
        const removed = changes.removedTools.length;
        if (added > 0 || removed > 0) {
          parts.push(`工具集变更 (+${added}/-${removed})`);
        } else {
          parts.push('工具 schema 变更');
        }
      }
    }

    const reason = parts.length > 0
      ? parts.join(', ')
      : '未知原因（可能是服务端驱逐或 TTL 过期）';

    state.pendingChanges = null;

    return {
      reason,
      prevCacheReadTokens: prev,
      curCacheReadTokens: cacheReadTokens,
      tokenDrop,
    };
  }

  /**
   * 通知发生了 compaction（对话压缩），下一轮 cache read 下降是预期行为。
   * 调用后会重置该 source 的 prevCacheReadTokens 基准。
   */
  notifyCompaction(source: string): void {
    const state = this.states.get(source);
    if (state) {
      state.prevCacheReadTokens = null;
    }
  }

  /** 重置所有跟踪状态（测试/会话重置用） */
  resetAll(): void {
    this.states.clear();
  }

  /** 清理指定 source 的跟踪状态（agent 退出时用） */
  cleanup(source: string): void {
    this.states.delete(source);
  }

  /** 获取当前跟踪的 source 数量（用于调试） */
  get trackedSourceCount(): number {
    return this.states.size;
  }
}

/** 全局单例，供 api_client 使用 */
export const globalCacheBreakDetector = new PromptCacheBreakDetector();
