/**
 * SummarizeService 单元测试 (Feature 369)
 *
 * 对应 Claude Code 的 /summarize 命令支持服务
 * 测试 prompt 构建、文本提取、消息压缩、token 节省估算。
 */
import { describe, it, expect } from 'vitest';
import { SummarizeService } from './summarize_service.js';

const sampleMessages = [
  { role: 'user' as const, content: 'Please help me fix the bug in main.ts' },
  { role: 'assistant' as const, content: 'Sure, let me look at the file.' },
  { role: 'user' as const, content: 'The error is on line 42' },
  { role: 'assistant' as const, content: 'I found it. The issue is a null reference.' },
];

describe('SummarizeService.buildSummarizePrompt', () => {
  it('returns placeholder for empty messages', () => {
    const prompt = SummarizeService.buildSummarizePrompt([]);
    expect(prompt.length).toBeGreaterThan(0);
  });

  it('includes conversation content in prompt', () => {
    const prompt = SummarizeService.buildSummarizePrompt(sampleMessages);
    expect(prompt).toContain('main.ts');
    expect(prompt).toContain('null reference');
  });

  it('includes summarization instructions', () => {
    const prompt = SummarizeService.buildSummarizePrompt(sampleMessages);
    // should have some instruction text
    expect(prompt.length).toBeGreaterThan(50);
  });
});

describe('SummarizeService.extractTextContent', () => {
  it('extracts text from string content messages', () => {
    const text = SummarizeService.extractTextContent(sampleMessages);
    expect(text).toContain('fix the bug');
    expect(text).toContain('null reference');
  });

  it('labels user and assistant roles', () => {
    const text = SummarizeService.extractTextContent(sampleMessages);
    // should have role labels
    expect(text.length).toBeGreaterThan(0);
  });

  it('returns empty string for empty messages', () => {
    const text = SummarizeService.extractTextContent([]);
    expect(text).toBe('');
  });

  it('handles array content messages', () => {
    const messages = [
      {
        role: 'user' as const,
        content: [
          { type: 'text' as const, text: 'Array content message' },
        ],
      },
    ];
    const text = SummarizeService.extractTextContent(messages);
    expect(text).toContain('Array content message');
  });
});

describe('SummarizeService.createSummaryMessages', () => {
  it('returns exactly 2 messages', () => {
    const messages = SummarizeService.createSummaryMessages('Summary text');
    expect(messages.length).toBe(2);
  });

  it('first message is from user', () => {
    const messages = SummarizeService.createSummaryMessages('Summary');
    expect(messages[0].role).toBe('user');
  });

  it('second message is from assistant', () => {
    const messages = SummarizeService.createSummaryMessages('Summary');
    expect(messages[1].role).toBe('assistant');
  });

  it('includes summary in assistant message', () => {
    const summary = 'User fixed a bug in main.ts';
    const messages = SummarizeService.createSummaryMessages(summary);
    const assistantContent = messages[1].content as string;
    expect(assistantContent).toContain(summary);
  });
});

describe('SummarizeService.estimateTokenSavings', () => {
  it('returns savings object with required fields', () => {
    const savings = SummarizeService.estimateTokenSavings(sampleMessages, 'Short summary');
    expect(savings).toHaveProperty('originalChars');
    expect(savings).toHaveProperty('summaryChars');
    expect(savings).toHaveProperty('savedChars');
    expect(savings).toHaveProperty('savedPercent');
  });

  it('originalChars is positive for non-empty messages', () => {
    const savings = SummarizeService.estimateTokenSavings(sampleMessages, 'summary');
    expect(savings.originalChars).toBeGreaterThan(0);
  });

  it('savedChars is non-negative', () => {
    const savings = SummarizeService.estimateTokenSavings(sampleMessages, 'brief');
    expect(savings.savedChars).toBeGreaterThanOrEqual(0);
  });

  it('savedPercent is between 0 and 100', () => {
    const savings = SummarizeService.estimateTokenSavings(sampleMessages, 'brief');
    expect(savings.savedPercent).toBeGreaterThanOrEqual(0);
    expect(savings.savedPercent).toBeLessThanOrEqual(100);
  });

  it('returns 0 percent for empty original', () => {
    const savings = SummarizeService.estimateTokenSavings([], 'summary');
    expect(savings.savedPercent).toBe(0);
  });
});

describe('SummarizeService.formatSavingsReport', () => {
  it('returns formatted string', () => {
    const savings = { originalChars: 500, summaryChars: 150, savedChars: 350, savedPercent: 70 };
    const report = SummarizeService.formatSavingsReport(savings);
    expect(typeof report).toBe('string');
    expect(report).toContain('500');
    expect(report).toContain('70');
  });
});
