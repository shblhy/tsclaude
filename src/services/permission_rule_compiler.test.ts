/**
 * TDD 测试：PermissionRuleCompiler
 *
 * 对应 Claude Code 的 shellRuleMatching 机制：
 * 将 allow/deny 规则字符串编译为可高效匹配的规则对象，
 * 支持精确匹配、前缀通配（Bash(git:*)）、域名匹配（WebFetch(*.github.com)）。
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PermissionRuleCompiler } from './permission_rule_compiler.js';

describe('PermissionRuleCompiler', () => {
  // ── compile basic rule ────────────────────────────────────────────────────────

  it('compiles simple tool name rule', () => {
    const compiler = new PermissionRuleCompiler();
    const rule = compiler.compile('Read');
    assert.ok(rule !== null);
    assert.equal(rule.toolName, 'Read');
  });

  it('compiles tool with wildcard argument rule', () => {
    const compiler = new PermissionRuleCompiler();
    const rule = compiler.compile('Bash(git:*)');
    assert.ok(rule !== null);
    assert.equal(rule.toolName, 'Bash');
    assert.ok(rule.argPattern !== undefined);
  });

  it('compiles tool with exact argument rule', () => {
    const compiler = new PermissionRuleCompiler();
    const rule = compiler.compile('Bash(ls -la)');
    assert.equal(rule.toolName, 'Bash');
    assert.ok(rule.argPattern !== undefined);
  });

  it('compiles WebFetch with domain pattern', () => {
    const compiler = new PermissionRuleCompiler();
    const rule = compiler.compile('WebFetch(*.github.com)');
    assert.equal(rule.toolName, 'WebFetch');
    assert.ok(rule.argPattern !== undefined);
  });

  // ── matches ───────────────────────────────────────────────────────────────────

  it('matches exact tool name without args', () => {
    const compiler = new PermissionRuleCompiler();
    const rule = compiler.compile('Read');
    assert.equal(compiler.matches(rule, 'Read', ''), true);
    assert.equal(compiler.matches(rule, 'Write', ''), false);
  });

  it('matches Bash prefix wildcard', () => {
    const compiler = new PermissionRuleCompiler();
    const rule = compiler.compile('Bash(git:*)');
    assert.equal(compiler.matches(rule, 'Bash', 'git status'), true);
    assert.equal(compiler.matches(rule, 'Bash', 'git commit -m "test"'), true);
    assert.equal(compiler.matches(rule, 'Bash', 'rm -rf /'), false);
  });

  it('matches WebFetch wildcard domain', () => {
    const compiler = new PermissionRuleCompiler();
    const rule = compiler.compile('WebFetch(*.github.com)');
    assert.equal(compiler.matches(rule, 'WebFetch', 'https://api.github.com/repos'), true);
    assert.equal(compiler.matches(rule, 'WebFetch', 'https://evil.com'), false);
  });

  it('matches exact arg string', () => {
    const compiler = new PermissionRuleCompiler();
    const rule = compiler.compile('Bash(ls -la)');
    assert.equal(compiler.matches(rule, 'Bash', 'ls -la'), true);
    assert.equal(compiler.matches(rule, 'Bash', 'ls -l'), false);
  });

  // ── compileAll ────────────────────────────────────────────────────────────────

  it('compileAll compiles array of rule strings', () => {
    const compiler = new PermissionRuleCompiler();
    const rules = compiler.compileAll(['Read', 'Write', 'Bash(git:*)']);
    assert.equal(rules.length, 3);
  });

  it('compileAll filters out invalid rule strings', () => {
    const compiler = new PermissionRuleCompiler();
    const rules = compiler.compileAll(['Read', '', '  ']);
    assert.equal(rules.length, 1);
  });

  // ── anyMatch ─────────────────────────────────────────────────────────────────

  it('anyMatch returns true when at least one rule matches', () => {
    const compiler = new PermissionRuleCompiler();
    const rules = compiler.compileAll(['Read', 'Bash(git:*)']);
    assert.equal(compiler.anyMatch(rules, 'Bash', 'git status'), true);
  });

  it('anyMatch returns false when no rule matches', () => {
    const compiler = new PermissionRuleCompiler();
    const rules = compiler.compileAll(['Read', 'Bash(git:*)']);
    assert.equal(compiler.anyMatch(rules, 'Bash', 'rm -rf'), false);
  });
});
