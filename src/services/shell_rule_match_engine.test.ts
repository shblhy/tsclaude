/**
 * ShellRuleMatchEngine 单元测试
 * TDD: 先写测试
 *
 * Shell 权限规则匹配引擎，对应 Claude Code 的 shellRuleMatching 子系统
 */
import { describe, it, expect } from 'vitest';
import { ShellRuleMatchEngine, type MatchResult } from './shell_rule_match_engine.js';

describe('ShellRuleMatchEngine', () => {
  const engine = new ShellRuleMatchEngine();

  describe('exact match', () => {
    it('matches exact command', () => {
      const result = engine.match('git status', ['git status']);
      expect(result.matched).toBe(true);
      expect(result.rule).toBe('git status');
    });

    it('does not match different command', () => {
      const result = engine.match('git push', ['git status']);
      expect(result.matched).toBe(false);
    });

    it('matches case sensitively', () => {
      const result = engine.match('Git Status', ['git status']);
      expect(result.matched).toBe(false);
    });
  });

  describe('prefix wildcard match', () => {
    it('matches command with trailing wildcard', () => {
      const result = engine.match('git commit -m "fix"', ['git commit:*']);
      expect(result.matched).toBe(true);
      expect(result.rule).toBe('git commit:*');
    });

    it('matches tool prefix pattern Bash(cmd:*)', () => {
      const result = engine.match('ls -la /tmp', ['Bash(ls:*)']);
      expect(result.matched).toBe(true);
    });

    it('does not match when prefix differs', () => {
      const result = engine.match('rm -rf /tmp', ['Bash(ls:*)']);
      expect(result.matched).toBe(false);
    });

    it('matches Read tool with path prefix', () => {
      const result = engine.match('Read(/home/user/file.txt)', ['Read(/home/user:*)']);
      expect(result.matched).toBe(true);
    });

    it('wildcard at end matches anything after prefix', () => {
      const result = engine.match('npm install lodash --save', ['npm install:*']);
      expect(result.matched).toBe(true);
    });
  });

  describe('glob wildcard match', () => {
    it('matches with * in middle', () => {
      const result = engine.match('git push origin main', ['git push * main']);
      expect(result.matched).toBe(true);
    });

    it('matches file extensions with glob', () => {
      const result = engine.match('Read(src/main.ts)', ['Read(src/*.ts)']);
      expect(result.matched).toBe(true);
    });

    it('does not match wrong extension', () => {
      const result = engine.match('Read(src/main.js)', ['Read(src/*.ts)']);
      expect(result.matched).toBe(false);
    });
  });

  describe('multiple rules', () => {
    it('returns first matching rule', () => {
      const rules = ['git status', 'git commit:*', 'git push:*'];
      const result = engine.match('git commit -m "test"', rules);
      expect(result.matched).toBe(true);
      expect(result.rule).toBe('git commit:*');
    });

    it('returns no match when none match', () => {
      const rules = ['git status', 'git pull'];
      const result = engine.match('rm -rf /', rules);
      expect(result.matched).toBe(false);
      expect(result.rule).toBeUndefined();
    });
  });

  describe('deny check', () => {
    it('detects command matched in deny list', () => {
      const denied = engine.isDenied('rm -rf /tmp', ['Bash(rm:*)', 'Bash(curl:*)']);
      expect(denied).toBe(true);
    });

    it('not denied when not in deny list', () => {
      const denied = engine.isDenied('git status', ['Bash(rm:*)', 'Bash(curl:*)']);
      expect(denied).toBe(false);
    });
  });

  describe('allow check', () => {
    it('detects command in allow list', () => {
      const allowed = engine.isAllowed('git status', ['git status', 'git log:*']);
      expect(allowed).toBe(true);
    });

    it('not allowed when not in allow list', () => {
      const allowed = engine.isAllowed('rm -rf /', ['git status', 'git log:*']);
      expect(allowed).toBe(false);
    });
  });

  describe('tool pattern extraction', () => {
    it('extracts command from Bash(...) pattern', () => {
      const cmd = engine.extractBashCommand('Bash(git commit:*)');
      expect(cmd).toBe('git commit:*');
    });

    it('returns null for non-Bash pattern', () => {
      const cmd = engine.extractBashCommand('Read(src/*.ts)');
      expect(cmd).toBeNull();
    });

    it('handles nested parens', () => {
      const cmd = engine.extractBashCommand('Bash(echo "hello world":*)');
      expect(cmd).toBe('echo "hello world":*');
    });
  });

  describe('matchResult details', () => {
    it('includes match type in result', () => {
      const result = engine.match('git status', ['git status']);
      expect(result.matchType).toBe('exact');
    });

    it('reports wildcard match type', () => {
      const result = engine.match('git commit -m test', ['git commit:*']);
      expect(result.matchType).toBe('prefix');
    });

    it('reports glob match type', () => {
      const result = engine.match('Read(src/main.ts)', ['Read(src/*.ts)']);
      expect(result.matchType).toBe('glob');
    });
  });
});
