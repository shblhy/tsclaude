/**
 * BashOutputLimiter 测试
 *
 * 对应 Claude Code 中对 Bash 命令输出的大小限制逻辑
 * 防止巨型输出导致 context window 溢出
 */
import { describe, it, expect } from 'vitest';
import { BashOutputLimiter, DEFAULT_MAX_OUTPUT_CHARS } from './bash_output_limiter.js';

describe('BashOutputLimiter', () => {
  describe('limitOutput', () => {
    it('短输出不截断', () => {
      const limiter = new BashOutputLimiter();
      const output = 'hello world';
      expect(limiter.limitOutput(output)).toBe(output);
    });

    it('超出默认限制时截断', () => {
      const limiter = new BashOutputLimiter();
      const longOutput = 'a'.repeat(DEFAULT_MAX_OUTPUT_CHARS + 100);
      const result = limiter.limitOutput(longOutput);
      expect(result.length).toBeLessThan(longOutput.length);
    });

    it('截断后包含提示信息', () => {
      const limiter = new BashOutputLimiter();
      const longOutput = 'x'.repeat(DEFAULT_MAX_OUTPUT_CHARS + 1000);
      const result = limiter.limitOutput(longOutput);
      expect(result).toContain('[输出已截断');
    });

    it('截断后总长度不超过限制加上提示信息长度', () => {
      const limiter = new BashOutputLimiter();
      const maxChars = 1000;
      const limiterCustom = new BashOutputLimiter({ maxOutputChars: maxChars });
      const longOutput = 'b'.repeat(maxChars * 2);
      const result = limiterCustom.limitOutput(longOutput);
      // 允许提示信息额外占用 200 字符
      expect(result.length).toBeLessThanOrEqual(maxChars + 200);
    });

    it('空输出不变', () => {
      const limiter = new BashOutputLimiter();
      expect(limiter.limitOutput('')).toBe('');
    });

    it('恰好等于限制时不截断', () => {
      const maxChars = 100;
      const limiter = new BashOutputLimiter({ maxOutputChars: maxChars });
      const output = 'c'.repeat(maxChars);
      expect(limiter.limitOutput(output)).toBe(output);
    });

    it('截断时保留输出头部', () => {
      const maxChars = 50;
      const limiter = new BashOutputLimiter({ maxOutputChars: maxChars });
      const output = 'HEAD_' + 'd'.repeat(200);
      const result = limiter.limitOutput(output);
      expect(result).toContain('HEAD_');
    });

    it('截断信息包含字符数统计', () => {
      const maxChars = 50;
      const limiter = new BashOutputLimiter({ maxOutputChars: maxChars });
      const totalChars = 500;
      const output = 'e'.repeat(totalChars);
      const result = limiter.limitOutput(output);
      expect(result).toContain(String(totalChars));
    });
  });

  describe('limitLines', () => {
    it('行数未超限时不截断', () => {
      const limiter = new BashOutputLimiter({ maxLines: 10 });
      const output = Array(5).fill('line').join('\n');
      expect(limiter.limitOutput(output)).toBe(output);
    });

    it('行数超限时截断', () => {
      const limiter = new BashOutputLimiter({ maxLines: 3 });
      const output = Array(10).fill('line').join('\n');
      const result = limiter.limitOutput(output);
      expect(result.split('\n').length).toBeLessThanOrEqual(4); // 3 行 + 提示
    });
  });

  describe('isOversized', () => {
    it('输出未超限返回 false', () => {
      const limiter = new BashOutputLimiter({ maxOutputChars: 1000 });
      expect(limiter.isOversized('short')).toBe(false);
    });

    it('输出超限返回 true', () => {
      const limiter = new BashOutputLimiter({ maxOutputChars: 10 });
      expect(limiter.isOversized('a'.repeat(100))).toBe(true);
    });
  });
});
