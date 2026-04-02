/**
 * 第3层：业务逻辑层 - 上下文窗口估算器
 *
 * 估算当前对话占用的上下文窗口比例，帮助用户决定何时 compact。
 *
 * 功能：
 * - 基于字符数粗略估算 token 数（中文/英文混合）
 * - 按模型查询上下文窗口大小
 * - 计算使用率百分比
 * - 建议是否需要 compact
 * - 格式化显示
 */
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';

/** 模型上下文窗口大小（tokens） */
const MODEL_CONTEXT_LIMITS: Record<string, number> = {
  sonnet: 200_000,
  opus: 200_000,
  haiku: 200_000,
};

const DEFAULT_CONTEXT_LIMIT = 200_000;
const DEFAULT_COMPACT_THRESHOLD = 0.8; // 80% 触发建议

/** 估算配置 */
export interface EstimatorOptions {
  /** 上下文窗口大小覆盖 */
  contextLimit?: number;
  /** compact 建议阈值（0~1，默认 0.8） */
  compactThreshold?: number;
  /** 系统提示词的 token 估算值 */
  systemPromptTokens?: number;
}

/** 估算结果 */
export interface ContextUsage {
  estimatedTokens: number;
  contextLimit: number;
  usagePercent: number;
  remainingTokens: number;
  shouldCompact: boolean;
  messageCount: number;
}

/**
 * 估算字符串的 token 数
 *
 * 规则：
 * - ASCII 字符：约 4 字符/token
 * - 中文/CJK 字符：约 2 字符/token
 * - 混合取加权平均
 */
export function estimateTokenCount(text: string): number {
  if (!text) return 0;

  let asciiChars = 0;
  let cjkChars = 0;

  for (const ch of text) {
    const code = ch.codePointAt(0)!;
    if (code <= 127) {
      asciiChars++;
    } else {
      cjkChars++;
    }
  }

  return Math.ceil(asciiChars / 4 + cjkChars / 2);
}

/** 获取模型的上下文窗口大小 */
export function getModelContextLimit(modelId: string): number {
  const lower = modelId.toLowerCase();
  for (const [key, limit] of Object.entries(MODEL_CONTEXT_LIMITS)) {
    if (lower.includes(key)) return limit;
  }
  return DEFAULT_CONTEXT_LIMIT;
}

export class ContextWindowEstimator {
  private contextLimit: number;
  private compactThreshold: number;
  private systemPromptTokens: number;

  constructor(model: string, options: EstimatorOptions = {}) {
    this.contextLimit = options.contextLimit ?? getModelContextLimit(model);
    this.compactThreshold = options.compactThreshold ?? DEFAULT_COMPACT_THRESHOLD;
    this.systemPromptTokens = options.systemPromptTokens ?? 0;
  }

  /** 估算当前消息列表的上下文使用情况 */
  estimate(messages: MessageParam[]): ContextUsage {
    let totalTokens = this.systemPromptTokens;

    for (const msg of messages) {
      totalTokens += estimateMessageTokens(msg);
    }

    const usagePercent = this.contextLimit > 0
      ? Math.round((totalTokens / this.contextLimit) * 100)
      : 0;

    return {
      estimatedTokens: totalTokens,
      contextLimit: this.contextLimit,
      usagePercent,
      remainingTokens: Math.max(0, this.contextLimit - totalTokens),
      shouldCompact: totalTokens / this.contextLimit >= this.compactThreshold,
      messageCount: messages.length,
    };
  }

  /** 格式化使用情况 */
  formatUsage(messages: MessageParam[]): string {
    const u = this.estimate(messages);
    const bar = makeBar(u.usagePercent);

    const lines: string[] = [];
    lines.push(`上下文窗口: ${bar} ${u.usagePercent}%`);
    lines.push(`  估算 tokens: ${fmt(u.estimatedTokens)} / ${fmt(u.contextLimit)}`);
    lines.push(`  剩余: ~${fmt(u.remainingTokens)} tokens`);
    lines.push(`  消息数: ${u.messageCount}`);
    if (u.shouldCompact) {
      lines.push('  建议: 使用 /compact 压缩上下文');
    }
    return lines.join('\n');
  }
}

/** 估算单条消息的 token 数 */
function estimateMessageTokens(msg: MessageParam): number {
  if (typeof msg.content === 'string') {
    return estimateTokenCount(msg.content) + 4; // role overhead
  }
  if (Array.isArray(msg.content)) {
    let tokens = 4; // role overhead
    for (const block of msg.content as any[]) {
      if (block.type === 'text' && block.text) {
        tokens += estimateTokenCount(block.text);
      } else if (block.type === 'tool_use') {
        tokens += estimateTokenCount(block.name ?? '') + estimateTokenCount(JSON.stringify(block.input ?? {}));
      } else if (block.type === 'tool_result') {
        tokens += estimateTokenCount(typeof block.content === 'string' ? block.content : JSON.stringify(block.content ?? ''));
      }
    }
    return tokens;
  }
  return 4;
}

/** 生成进度条 */
function makeBar(percent: number): string {
  const width = 20;
  const filled = Math.round((percent / 100) * width);
  const empty = width - filled;
  return '[' + '█'.repeat(Math.min(filled, width)) + '░'.repeat(Math.max(empty, 0)) + ']';
}

/** 格式化数字 */
function fmt(n: number): string {
  return n.toLocaleString('en-US');
}
