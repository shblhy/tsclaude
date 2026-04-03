/**
 * ToolResultTruncator 测试
 *
 * 对应 Claude Code 的 maxResultSizeChars 工具结果大小限制
 * 每个工具都有 maxResultSizeChars 属性，超出时截断结果
 */
import { describe, it, expect } from 'vitest';
import { ToolResultTruncator, DEFAULT_MAX_RESULT_CHARS } from './tool_result_truncator.js';

describe('ToolResultTruncator', () => {
  const truncator = new ToolResultTruncator();

  describe('未超限时原样返回', () => {
    it('短结果不截断', () => {
      const result = 'short result';
      expect(truncator.truncate(result)).toBe(result);
    });

    it('空结果不截断', () => {
      expect(truncator.truncate('')).toBe('');
    });

    it('恰好等于默认限制时不截断', () => {
      const result = 'a'.repeat(DEFAULT_MAX_RESULT_CHARS);
      expect(truncator.truncate(result)).toBe(result);
    });
  });

  describe('超限时截断', () => {
    it('超出默认限制时截断', () => {
      const result = 'a'.repeat(DEFAULT_MAX_RESULT_CHARS + 100);
      const truncated = truncator.truncate(result);
      expect(truncated.length).toBeLessThan(result.length);
    });

    it('截断后包含提示信息', () => {
      const result = 'b'.repeat(DEFAULT_MAX_RESULT_CHARS + 1000);
      const truncated = truncator.truncate(result);
      expect(truncated).toContain('[结果已截断');
    });

    it('截断后包含总字符数', () => {
      const total = DEFAULT_MAX_RESULT_CHARS + 5000;
      const result = 'c'.repeat(total);
      const truncated = truncator.truncate(result);
      expect(truncated).toContain(String(total));
    });
  });

  describe('自定义限制', () => {
    it('自定义 maxChars 生效', () => {
      const customTruncator = new ToolResultTruncator({ maxChars: 100 });
      const result = 'd'.repeat(200);
      const truncated = customTruncator.truncate(result);
      expect(truncated.length).toBeLessThanOrEqual(200); // 100 + hint
      expect(truncated).toContain('[结果已截断');
    });

    it('按工具名指定不同限制', () => {
      const customTruncator = new ToolResultTruncator({
        perToolMaxChars: { 'Read': 50, 'Bash': 200 },
      });
      const longResult = 'e'.repeat(100);
      const readTruncated = customTruncator.truncate(longResult, 'Read');
      const bashResult = customTruncator.truncate(longResult, 'Bash');

      expect(readTruncated).toContain('[结果已截断');
      expect(bashResult).toBe(longResult); // 100 < 200，不截断
    });
  });

  describe('needsTruncation', () => {
    it('未超限返回 false', () => {
      expect(truncator.needsTruncation('short')).toBe(false);
    });

    it('超限返回 true', () => {
      const result = 'f'.repeat(DEFAULT_MAX_RESULT_CHARS + 1);
      expect(truncator.needsTruncation(result)).toBe(true);
    });
  });

  describe('getLimit', () => {
    it('无工具名返回默认限制', () => {
      expect(truncator.getLimit()).toBe(DEFAULT_MAX_RESULT_CHARS);
    });

    it('有工具名但无特定配置返回默认限制', () => {
      expect(truncator.getLimit('UnknownTool')).toBe(DEFAULT_MAX_RESULT_CHARS);
    });

    it('有特定配置时返回工具专属限制', () => {
      const customTruncator = new ToolResultTruncator({ perToolMaxChars: { 'Read': 1000 } });
      expect(customTruncator.getLimit('Read')).toBe(1000);
    });
  });
});
