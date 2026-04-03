/**
 * TDD: PermissionRuleGlobMatcher
 *
 * 对应 Claude Code 的 shellRuleMatching 权限规则匹配
 * 支持 Bash(cmd:*) 格式的 allow/deny 规则匹配
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PermissionRuleGlobMatcher } from './permission_rule_glob_matcher.js';

describe('PermissionRuleGlobMatcher', () => {
  const m = new PermissionRuleGlobMatcher();

  it('exact match on simple tool name', () => {
    assert.equal(m.matches('Read', 'Read'), true);
    assert.equal(m.matches('Read', 'Write'), false);
  });

  it('wildcard * matches any tool', () => {
    assert.equal(m.matches('*', 'Read'), true);
    assert.equal(m.matches('*', 'Bash'), true);
  });

  it('Bash(cmd:*) prefix matching', () => {
    assert.equal(m.matches('Bash(git:*)', 'Bash(git status)'), true);
    assert.equal(m.matches('Bash(git:*)', 'Bash(npm install)'), false);
  });

  it('Bash(cmd:*) exact command matching without colon', () => {
    assert.equal(m.matches('Bash(ls)', 'Bash(ls)'), true);
    assert.equal(m.matches('Bash(ls)', 'Bash(ls -la)'), false);
  });

  it('Bash(*) matches any bash command', () => {
    assert.equal(m.matches('Bash(*)', 'Bash(rm -rf /)'), true);
    assert.equal(m.matches('Bash(*)', 'Bash(echo hello)'), true);
  });

  it('WebFetch(domain:*) domain prefix matching', () => {
    assert.equal(m.matches('WebFetch(domain:example.com)', 'WebFetch(domain:example.com)'), true);
    assert.equal(m.matches('WebFetch(domain:example.com)', 'WebFetch(domain:other.com)'), false);
  });

  it('case sensitive matching', () => {
    assert.equal(m.matches('read', 'Read'), false);
    assert.equal(m.matches('Read', 'read'), false);
  });

  it('matchesAny returns true if any rule matches', () => {
    const rules = ['Read', 'Glob', 'Grep'];
    assert.equal(m.matchesAny(rules, 'Read'), true);
    assert.equal(m.matchesAny(rules, 'Write'), false);
  });

  it('matchesAny with wildcard rule', () => {
    const rules = ['Read', '*'];
    assert.equal(m.matchesAny(rules, 'Bash(anything)'), true);
  });

  it('empty rules array returns false', () => {
    assert.equal(m.matchesAny([], 'Read'), false);
  });

  it('Bash(rm:*) matches rm commands', () => {
    assert.equal(m.matches('Bash(rm:*)', 'Bash(rm -rf /tmp/foo)'), true);
    assert.equal(m.matches('Bash(rm:*)', 'Bash(ls /tmp)'), false);
  });

  it('extractToolName extracts name from Bash(...) format', () => {
    assert.equal(m.extractToolName('Bash(git status)'), 'Bash');
    assert.equal(m.extractToolName('Read'), 'Read');
    assert.equal(m.extractToolName('WebFetch(domain:example.com)'), 'WebFetch');
  });

  it('isWildcard detects wildcard patterns', () => {
    assert.equal(m.isWildcard('*'), true);
    assert.equal(m.isWildcard('Bash(*)'), true);
    assert.equal(m.isWildcard('Read'), false);
  });
});
