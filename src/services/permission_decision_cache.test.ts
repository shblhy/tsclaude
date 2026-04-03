/**
 * TDD: PermissionDecisionCache - 权限决策缓存
 *
 * 对应 Claude Code 的 permission_cache.ts：
 * - 缓存用户对工具调用的权限决策（allow/deny）
 * - 支持基于工具名+参数模式的精确匹配和前缀匹配
 * - 会话级缓存，重置后清空
 * - 区分"一次性"决策和"永久"决策
 */
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { PermissionDecisionCache, DecisionType } from './permission_decision_cache.js';

describe('PermissionDecisionCache', () => {
  let cache: PermissionDecisionCache;

  beforeEach(() => {
    cache = new PermissionDecisionCache();
  });

  describe('store and lookup exact match', () => {
    it('returns null for unknown tool+args', () => {
      const result = cache.lookup('Bash', 'ls -la');
      assert.equal(result, null);
    });

    it('returns stored allow decision', () => {
      cache.store('Bash', 'ls -la', DecisionType.Allow);
      assert.equal(cache.lookup('Bash', 'ls -la'), DecisionType.Allow);
    });

    it('returns stored deny decision', () => {
      cache.store('Bash', 'rm -rf /', DecisionType.Deny);
      assert.equal(cache.lookup('Bash', 'rm -rf /'), DecisionType.Deny);
    });

    it('different args do not collide', () => {
      cache.store('Bash', 'ls', DecisionType.Allow);
      assert.equal(cache.lookup('Bash', 'pwd'), null);
    });

    it('different tools do not collide', () => {
      cache.store('Bash', 'ls', DecisionType.Allow);
      assert.equal(cache.lookup('Read', 'ls'), null);
    });
  });

  describe('prefix matching', () => {
    it('matches stored prefix rule', () => {
      cache.storePrefix('Bash', 'git ', DecisionType.Allow);
      assert.equal(cache.lookup('Bash', 'git status'), DecisionType.Allow);
      assert.equal(cache.lookup('Bash', 'git commit -m "fix"'), DecisionType.Allow);
    });

    it('prefix rule does not match unrelated command', () => {
      cache.storePrefix('Bash', 'git ', DecisionType.Allow);
      assert.equal(cache.lookup('Bash', 'npm install'), null);
    });

    it('exact match takes precedence over prefix match', () => {
      cache.storePrefix('Bash', 'git ', DecisionType.Allow);
      cache.store('Bash', 'git push --force', DecisionType.Deny);
      assert.equal(cache.lookup('Bash', 'git push --force'), DecisionType.Deny);
      assert.equal(cache.lookup('Bash', 'git status'), DecisionType.Allow);
    });
  });

  describe('once decisions', () => {
    it('once decision is consumed after first lookup', () => {
      cache.store('Bash', 'npm install', DecisionType.Allow, { once: true });
      assert.equal(cache.lookup('Bash', 'npm install'), DecisionType.Allow);
      // Second lookup returns null (decision consumed)
      assert.equal(cache.lookup('Bash', 'npm install'), null);
    });

    it('non-once decision persists across lookups', () => {
      cache.store('Bash', 'ls', DecisionType.Allow);
      cache.lookup('Bash', 'ls');
      assert.equal(cache.lookup('Bash', 'ls'), DecisionType.Allow);
    });
  });

  describe('clear', () => {
    it('clear removes all decisions', () => {
      cache.store('Bash', 'ls', DecisionType.Allow);
      cache.storePrefix('Bash', 'git ', DecisionType.Allow);
      cache.clear();
      assert.equal(cache.lookup('Bash', 'ls'), null);
      assert.equal(cache.lookup('Bash', 'git status'), null);
    });

    it('clearTool removes only that tool decisions', () => {
      cache.store('Bash', 'ls', DecisionType.Allow);
      cache.store('Read', '/tmp/file', DecisionType.Allow);
      cache.clearTool('Bash');
      assert.equal(cache.lookup('Bash', 'ls'), null);
      assert.equal(cache.lookup('Read', '/tmp/file'), DecisionType.Allow);
    });
  });

  describe('size', () => {
    it('size returns total cached decisions', () => {
      cache.store('Bash', 'ls', DecisionType.Allow);
      cache.store('Bash', 'pwd', DecisionType.Allow);
      cache.storePrefix('Bash', 'git ', DecisionType.Allow);
      assert.equal(cache.size, 3);
    });
  });
});
