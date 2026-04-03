import { describe, it, expect } from 'vitest';
import { ResponseQualityChecker } from './response_quality';

describe('ResponseQualityChecker', () => {
  const checker = new ResponseQualityChecker();

  describe('check - empty', () => {
    it('empty-string-poor', () => {
      const r = checker.check('');
      expect(r.quality).toBe('poor');
    });
    it('empty-has-empty-issue', () => {
      const r = checker.check('');
      expect(r.issues.some(i => i.type === 'empty')).toBe(true);
    });
    it('whitespace-only-poor', () => {
      const r = checker.check('   ');
      expect(r.quality).toBe('poor');
    });
  });

  describe('check - good', () => {
    it('normal-text-good', () => {
      const r = checker.check('This is a normal response with sufficient content.');
      expect(r.quality).toBe('good');
    });
    it('no-issues', () => {
      const r = checker.check('Hello world.');
      expect(r.issues.length).toBe(0);
    });
    it('textLength-correct', () => {
      const text = 'Hello';
      const r = checker.check(text);
      expect(r.textLength).toBe(5);
    });
  });

  describe('check - truncated', () => {
    it('unclosed-code-block-poor', () => {
      const r = checker.check('Here is code:\n```\nconsole.log("hi")');
      expect(r.quality).toBe('poor');
      expect(r.issues.some(i => i.type === 'truncated')).toBe(true);
    });
    it('closed-code-block-good', () => {
      const r = checker.check('```\ncode\n```');
      expect(r.quality).toBe('good');
    });
  });

  describe('check - repetition', () => {
    it('repeated-paragraph-poor', () => {
      const para = 'This is a long paragraph with meaningful content that repeats.';
      const text = `${para}\n\n${para}`;
      const r = checker.check(text);
      expect(r.issues.some(i => i.type === 'repetition')).toBe(true);
    });
    it('repeated-line', () => {
      const line = 'This line repeats many times over.';
      const text = [line, line].join('\n');
      const r = checker.check(text);
      expect(r.issues.some(i => i.type === 'repetition')).toBe(true);
    });
    it('unique-content-no-repetition', () => {
      const r = checker.check('Line one.\nLine two.\nLine three.');
      expect(r.issues.filter(i => i.type === 'repetition').length).toBe(0);
    });
  });

  describe('formatReport', () => {
    it('good-quality-message', () => {
      const r = checker.check('A perfectly good response.');
      expect(checker.formatReport(r)).toContain('良好');
    });
    it('poor-quality-includes-issues', () => {
      const r = checker.check('');
      const report = checker.formatReport(r);
      expect(report).toContain('差');
    });
    it('includes-text-length', () => {
      const text = 'Hello world.';
      const r = checker.check(text);
      expect(checker.formatReport(r)).toContain(String(text.length));
    });
    it('issues-show-severity', () => {
      const r = checker.check('```\nunclosed');
      const report = checker.formatReport(r);
      expect(report).toContain('high');
    });
  });
});
