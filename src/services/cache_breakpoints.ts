/**
 * 对话消息缓存断点
 *
 * 对应 Claude Code 的 prompt caching 优化
 * 在发送给 API 的消息中添加 cache_control breakpoints
 * 让 Anthropic API 能缓存前几轮对话，减少重复 token 计费
 *
 * 策略：给倒数第 2 和第 4 条消息添加断点
 * - 最新的消息不加（还没被缓存过）
 * - 太早的消息不加（已经超出缓存窗口）
 */
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';

const CACHE_CONTROL_EPHEMERAL = { type: 'ephemeral' as const };

/**
 * 给消息列表添加缓存断点，返回新数组（不修改原始消息）
 *
 * 断点位置：从末尾向前，在第 2 和第 4 条消息上添加
 * 要求：至少 4 条消息才添加断点
 */
export function addCacheBreakpoints(messages: MessageParam[]): MessageParam[] {
  if (messages.length < 4) {
    return messages.map(m => ({ ...m }));
  }

  const result: MessageParam[] = messages.map(m => ({ ...m }));

  // 断点位置：倒数第 2 和倒数第 4（跳过最后一条）
  const breakpointIndices: number[] = [];
  const len = result.length;

  // 倒数第 2 条（index = len - 2）
  if (len >= 2) breakpointIndices.push(len - 2);
  // 倒数第 4 条（index = len - 4）
  if (len >= 4) breakpointIndices.push(len - 4);

  for (const idx of breakpointIndices) {
    if (idx < 0 || idx >= len) continue;
    result[idx] = addCacheControlToMessage(result[idx]);
  }

  return result;
}

/** 给单条消息的 content 添加 cache_control */
function addCacheControlToMessage(msg: MessageParam): MessageParam {
  const content = msg.content;

  if (typeof content === 'string') {
    // 字符串 → 转为 content block 数组
    return {
      ...msg,
      content: [{
        type: 'text' as const,
        text: content,
        cache_control: CACHE_CONTROL_EPHEMERAL,
      }],
    };
  }

  if (Array.isArray(content) && content.length > 0) {
    // 数组 → 给最后一个 block 添加 cache_control
    const blocks = content.map((b: any) => ({ ...b }));
    const last = blocks[blocks.length - 1];
    blocks[blocks.length - 1] = { ...last, cache_control: CACHE_CONTROL_EPHEMERAL };
    return { ...msg, content: blocks };
  }

  return { ...msg };
}
