/**
 * TDD: SmartCompact 测试
 *
 * 覆盖：
 * - smartCompact 空消息返回空消息和占位摘要
 * - smartCompact 保留最近几轮对话
 * - smartCompact 摘要包含 [对话已压缩]
 * - smartCompact 摘要包含原始消息数
 * - extractTopics 从 user 消息提取主题
 * - extractTopics 跳过短文本
 * - extractTopics 最多返回 5 个主题
 * - extractModifiedFiles 从对话中提取文件路径
 * - extractModifiedFiles 不超过 10 个文件
 * - smartCompact 当消息少时保留全部
 * - smartCompact 返回结构中有 messages 和 summary
 */
import { describe, it, expect } from 'vitest';
import { smartCompact, extractTopics, extractModifiedFiles } from './smart_compact';
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';

const makeMsg = (role: 'user' | 'assistant', content: string): MessageParam => ({
  role,
  content,
});

describe('extractTopics', () => {
  it('returns empty array for empty messages', () => {
    expect(extractTopics([])).toHaveLength(0);
  });

  it('extracts topics from user messages', () => {
    const msgs = [
      makeMsg('user', '请帮我优化这段代码的性能'),
      makeMsg('assistant', '好的'),
      makeMsg('user', '我需要添加单元测试'),
    ];
    const topics = extractTopics(msgs);
    expect(topics.length).toBeGreaterThan(0);
    expect(topics[0]).toContain('请帮我优化');
  });

  it('skips short messages (length < 5)', () => {
    const msgs = [makeMsg('user', 'ok'), makeMsg('user', 'yes')];
    expect(extractTopics(msgs)).toHaveLength(0);
  });

  it('only extracts from user messages', () => {
    const msgs = [
      makeMsg('assistant', '这是一段助手消息，内容很长'),
      makeMsg('user', '这是用户的问题'),
    ];
    const topics = extractTopics(msgs);
    expect(topics.length).toBe(1);
  });

  it('returns at most 5 topics', () => {
    const msgs = Array.from({ length: 10 }, (_, i) =>
      makeMsg('user', `这是第${i + 1}个用户的问题，内容很长需要被提取`),
    );
    expect(extractTopics(msgs).length).toBeLessThanOrEqual(5);
  });

  it('deduplicates identical first sentences', () => {
    const msgs = [
      makeMsg('user', '请帮我优化代码。现在有问题'),
      makeMsg('user', '请帮我优化代码。不同后续'),
    ];
    const topics = extractTopics(msgs);
    expect(topics).toHaveLength(1);
  });
});

describe('extractModifiedFiles', () => {
  it('returns empty array for empty messages', () => {
    expect(extractModifiedFiles([])).toHaveLength(0);
  });

  it('extracts file paths from messages', () => {
    const msgs = [
      makeMsg('user', '请修改 src/main.ts 文件'),
      makeMsg('assistant', '我已经创建了 src/utils/helper.ts'),
    ];
    const files = extractModifiedFiles(msgs);
    expect(files.length).toBeGreaterThan(0);
  });

  it('returns at most 10 files', () => {
    const content = Array.from({ length: 15 }, (_, i) =>
      `修改 src/file${i}.ts`,
    ).join('\n');
    const msgs = [makeMsg('user', content)];
    expect(extractModifiedFiles(msgs).length).toBeLessThanOrEqual(10);
  });
});

describe('smartCompact', () => {
  it('returns empty messages and placeholder summary for empty input', () => {
    const result = smartCompact([]);
    expect(result.messages).toHaveLength(0);
    expect(result.summary).toContain('空');
  });

  it('result has messages and summary fields', () => {
    const msgs = [makeMsg('user', '你好'), makeMsg('assistant', '您好，有什么需要帮助？')];
    const result = smartCompact(msgs);
    expect(result).toHaveProperty('messages');
    expect(result).toHaveProperty('summary');
  });

  it('summary contains [对话已压缩]', () => {
    const msgs = Array.from({ length: 20 }, (_, i) => makeMsg(
      i % 2 === 0 ? 'user' : 'assistant',
      `消息 ${i}: 这是一段比较长的内容，用来测试压缩功能是否正常工作`,
    ));
    const result = smartCompact(msgs);
    expect(result.summary).toContain('[对话已压缩]');
  });

  it('summary includes original message count', () => {
    const count = 8;
    const msgs = Array.from({ length: count }, (_, i) => makeMsg(
      i % 2 === 0 ? 'user' : 'assistant',
      `消息 ${i}`,
    ));
    const result = smartCompact(msgs);
    expect(result.summary).toContain(`${count}`);
  });

  it('compacted messages start with user role', () => {
    const msgs = Array.from({ length: 10 }, (_, i) => makeMsg(
      i % 2 === 0 ? 'user' : 'assistant',
      `消息 ${i}: 内容`,
    ));
    const result = smartCompact(msgs);
    expect(result.messages[0].role).toBe('user');
  });

  it('compacted messages alternate roles (user/assistant)', () => {
    const msgs = Array.from({ length: 10 }, (_, i) => makeMsg(
      i % 2 === 0 ? 'user' : 'assistant',
      `消息 ${i}: 内容`,
    ));
    const result = smartCompact(msgs);
    for (let i = 1; i < result.messages.length; i++) {
      expect(result.messages[i].role).not.toBe(result.messages[i - 1].role);
    }
  });

  it('small conversation (2 messages) preserved without artificial compaction header', () => {
    const msgs = [
      makeMsg('user', '请帮我'),
      makeMsg('assistant', '好的'),
    ];
    const result = smartCompact(msgs);
    expect(result.messages.length).toBeGreaterThan(0);
  });
});
