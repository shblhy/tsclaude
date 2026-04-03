import { describe, it, expect } from 'vitest';
import { InputValidator } from './input_validator';

describe('InputValidator', () => {
  describe('parseCommand', () => {
    it('non-slash-not-command', () => {
      const r = InputValidator.parseCommand('hello world');
      expect(r.isCommand).toBe(false);
      expect(r.command).toBe('');
      expect(r.args).toBe('');
    });
    it('slash-only-command', () => {
      const r = InputValidator.parseCommand('/help');
      expect(r.isCommand).toBe(true);
      expect(r.command).toBe('/help');
      expect(r.args).toBe('');
    });
    it('slash-with-args', () => {
      const r = InputValidator.parseCommand('/read file.ts');
      expect(r.isCommand).toBe(true);
      expect(r.command).toBe('/read');
      expect(r.args).toBe('file.ts');
    });
    it('empty-not-command', () => {
      const r = InputValidator.parseCommand('');
      expect(r.isCommand).toBe(false);
    });
  });

  describe('validateCommand', () => {
    const known = ['/help', '/read', '/write', '/clear'];
    it('valid-command', () => {
      const r = InputValidator.validateCommand('/help', known);
      expect(r.valid).toBe(true);
    });
    it('invalid-with-error', () => {
      const r = InputValidator.validateCommand('/unknown', known);
      expect(r.valid).toBe(false);
      expect(r.error).toContain('/unknown');
    });
    it('similar-command-suggestion', () => {
      const r = InputValidator.validateCommand('/hel', known);
      expect(r.suggestion).toBe('/help');
    });
  });

  describe('isValidPath', () => {
    it('valid-absolute-path', () => {
      expect(InputValidator.isValidPath('/home/user/file.ts')).toBe(true);
    });
    it('invalid-empty', () => {
      expect(InputValidator.isValidPath('')).toBe(false);
    });
    it('invalid-null-byte', () => {
      expect(InputValidator.isValidPath('/path/\0file')).toBe(false);
    });
    it('valid-relative-path', () => {
      expect(InputValidator.isValidPath('relative/path')).toBe(true);
    });
  });

  describe('validateNumber', () => {
    it('valid-in-range', () => {
      const r = InputValidator.validateNumber('5', { min: 0, max: 10 });
      expect(r.valid).toBe(true);
      expect(r.value).toBe(5);
    });
    it('invalid-nan', () => {
      const r = InputValidator.validateNumber('abc', {});
      expect(r.valid).toBe(false);
      expect(r.error).toBeTruthy();
    });
    it('below-min', () => {
      const r = InputValidator.validateNumber('-1', { min: 0 });
      expect(r.valid).toBe(false);
    });
    it('above-max', () => {
      const r = InputValidator.validateNumber('100', { max: 50 });
      expect(r.valid).toBe(false);
    });
    it('no-bounds-valid', () => {
      const r = InputValidator.validateNumber('999', {});
      expect(r.valid).toBe(true);
    });
  });

  describe('hasSuspiciousContent', () => {
    it('command-substitution', () => {
      expect(InputValidator.hasSuspiciousContent('$(rm -rf /)')).toBe(true);
    });
    it('backtick-substitution', () => {
      expect(InputValidator.hasSuspiciousContent('`ls`')).toBe(true);
    });
    it('pipe', () => {
      expect(InputValidator.hasSuspiciousContent('cat file | less')).toBe(true);
    });
    it('safe-input', () => {
      expect(InputValidator.hasSuspiciousContent('hello world')).toBe(false);
    });
    it('code-context-returns-false', () => {
      expect(InputValidator.hasSuspiciousContent('$(echo)', { codeContext: true })).toBe(false);
    });
  });

  describe('isBlank/isTooLong/sanitize', () => {
    it('blank-empty', () => {
      expect(InputValidator.isBlank('')).toBe(true);
      expect(InputValidator.isBlank('  ')).toBe(true);
    });
    it('not-blank', () => {
      expect(InputValidator.isBlank('hello')).toBe(false);
    });
    it('too-long', () => {
      expect(InputValidator.isTooLong('x'.repeat(101), 100)).toBe(true);
    });
    it('not-too-long', () => {
      expect(InputValidator.isTooLong('hello', 100)).toBe(false);
    });
    it('sanitize-trims', () => {
      expect(InputValidator.sanitize('  hello  ')).toBe('hello');
    });
  });
});
