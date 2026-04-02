/**
 * 上下文窗口使用分析
 *
 * 对应 Claude Code 的上下文管理和可视化
 * 估算各组件的 token 占用，帮助用户理解上下文使用情况
 */
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';

/** 单轮对话的 token 分解 */
export interface TurnBreakdown {
  index: number;
  role: string;
  tokens: number;
  preview: string;
}

/** 上下文使用报告 */
export interface ContextUsageReport {
  systemTokens: number;
  messageTokens: number;
  toolResultTokens: number;
  totalTokens: number;
  messageCount: number;
  turnBreakdown: TurnBreakdown[];
  systemPct: number;
  messagePct: number;
}

/**
 * 估算文本的 token 数量（简易估算，约 4 字符 = 1 token）
 * 实际 token 数取决于分词器，这里用粗略估算
 */
export function estimateTokens(text: string): number {
  if (!text) return 0;
  // 英文约 4 字符/token，中文约 2 字符/token
  // 混合使用约 3.5 字符/token
  return Math.ceil(text.length / 3.5);
}

/** 提取消息的文本内容 */
function extractText(content: MessageParam['content']): string {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';

  return content.map((block: any) => {
    if (block.type === 'text') return block.text || '';
    if (block.type === 'tool_result') return block.content || '';
    if (block.type === 'tool_use') return JSON.stringify(block.input || {});
    return '';
  }).join('\n');
}

/** 检测消息是否包含工具结果 */
function hasToolResult(content: MessageParam['content']): boolean {
  if (!Array.isArray(content)) return false;
  return content.some((block: any) => block.type === 'tool_result');
}

/**
 * 分析上下文窗口使用情况
 */
export function analyzeContextUsage(
  systemPrompt: string,
  messages: MessageParam[],
): ContextUsageReport {
  const systemTokens = estimateTokens(systemPrompt);
  let messageTokens = 0;
  let toolResultTokens = 0;
  const turnBreakdown: TurnBreakdown[] = [];

  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    const text = extractText(msg.content);
    const tokens = estimateTokens(text);

    if (hasToolResult(msg.content)) {
      toolResultTokens += tokens;
    }
    messageTokens += tokens;

    turnBreakdown.push({
      index: i,
      role: msg.role,
      tokens,
      preview: text.slice(0, 60).replace(/\n/g, ' '),
    });
  }

  const totalTokens = systemTokens + messageTokens;
  const systemPct = totalTokens > 0 ? Math.round((systemTokens / totalTokens) * 100) : 0;
  const messagePct = totalTokens > 0 ? Math.round((messageTokens / totalTokens) * 100) : 0;

  return {
    systemTokens,
    messageTokens,
    toolResultTokens,
    totalTokens,
    messageCount: messages.length,
    turnBreakdown,
    systemPct,
    messagePct,
  };
}
