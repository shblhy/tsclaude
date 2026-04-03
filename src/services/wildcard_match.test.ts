import { describe, it, expect } from 'vitest';
import {
  hasWildcards,
  matchWildcardPattern,
  parsePermissionRule,
  matchPermissionRule,
} from './wildcard_match.js';

describe('WildcardMatch', () => {
  describe('hasWildcards', () => {
    it('returns false for plain string', () => {
      expect(hasWildcards('git add')).toBe(false);
    });

    it('returns true for string with *', () => {
      expect(hasWildcards('git *')).toBe(true);
    });

    it('returns false for escaped star \\*', () => {
      expect(hasWildcards('price \\*')).toBe(false);
    });

    it('returns false for legacy :* prefix syntax', () => {
      expect(hasWildcards('npm:*')).toBe(false);
    });

    it('returns true for * anywhere else', () => {
      expect(hasWildcards('npm install *')).toBe(true);
    });

    it('returns true for \\\\* (escaped backslash then star)', () => {
      expect(hasWildcards('cmd \\\\*')).toBe(true);
    });
  });

  describe('matchWildcardPattern', () => {
    it('matches exact string', () => {
      expect(matchWildcardPattern('git add', 'git add')).toBe(true);
    });

    it('does not match different string', () => {
      expect(matchWildcardPattern('git add', 'git commit')).toBe(false);
    });

    it('* matches any suffix', () => {
      expect(matchWildcardPattern('git *', 'git status')).toBe(true);
      expect(matchWildcardPattern('git *', 'git commit -m "fix"')).toBe(true);
    });

    it('trailing " *" makes argument optional', () => {
      expect(matchWildcardPattern('git *', 'git')).toBe(true);
    });

    it('* in middle matches', () => {
      expect(matchWildcardPattern('npm * install', 'npm run install')).toBe(true);
    });

    it('\\* matches literal asterisk', () => {
      expect(matchWildcardPattern('price \\*', 'price *')).toBe(true);
      expect(matchWildcardPattern('price \\*', 'price anything')).toBe(false);
    });

    it('is case-sensitive by default', () => {
      expect(matchWildcardPattern('Git *', 'git status')).toBe(false);
    });

    it('caseInsensitive flag makes it case-insensitive', () => {
      expect(matchWildcardPattern('Git *', 'git status', true)).toBe(true);
    });
  });

  describe('parsePermissionRule', () => {
    it('parses exact rule', () => {
      expect(parsePermissionRule('git add')).toEqual({ type: 'exact', command: 'git add' });
    });

    it('parses legacy prefix rule (npm:*)', () => {
      expect(parsePermissionRule('npm:*')).toEqual({ type: 'prefix', prefix: 'npm' });
    });

    it('parses wildcard rule', () => {
      expect(parsePermissionRule('git *')).toEqual({ type: 'wildcard', pattern: 'git *' });
    });

    it('parses npm install * as wildcard', () => {
      expect(parsePermissionRule('npm install *')).toEqual({ type: 'wildcard', pattern: 'npm install *' });
    });

    it('parses escaped star as exact', () => {
      expect(parsePermissionRule('price \\*')).toEqual({ type: 'exact', command: 'price \\*' });
    });
  });

  describe('matchPermissionRule', () => {
    it('exact rule matches only exact command', () => {
      const rule = parsePermissionRule('git status');
      expect(matchPermissionRule(rule, 'git status')).toBe(true);
      expect(matchPermissionRule(rule, 'git status -v')).toBe(false);
    });

    it('prefix rule matches command and subcommands', () => {
      const rule = parsePermissionRule('npm:*');
      expect(matchPermissionRule(rule, 'npm')).toBe(true);
      expect(matchPermissionRule(rule, 'npm install')).toBe(true);
      expect(matchPermissionRule(rule, 'npx')).toBe(false);
    });

    it('prefix rule: command must be exactly prefix or prefix + space', () => {
      const rule = parsePermissionRule('git:*');
      expect(matchPermissionRule(rule, 'git')).toBe(true);
      expect(matchPermissionRule(rule, 'git push')).toBe(true);
      expect(matchPermissionRule(rule, 'gitk')).toBe(false);
    });

    it('wildcard rule uses pattern matching', () => {
      const rule = parsePermissionRule('git commit *');
      expect(matchPermissionRule(rule, 'git commit -m "fix"')).toBe(true);
      expect(matchPermissionRule(rule, 'git push')).toBe(false);
    });
  });
});
