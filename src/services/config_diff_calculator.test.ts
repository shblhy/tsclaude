/**
 * TDD 测试：ConfigDiffCalculator
 *
 * 对应 Claude Code 的 6 层配置合并系统：
 * 计算两个配置对象之间的差异，帮助用户理解配置变化来源
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ConfigDiffCalculator, DiffType, type ConfigDiff } from './config_diff_calculator.js';

describe('ConfigDiffCalculator', () => {
  const calc = new ConfigDiffCalculator();

  // ── no diff ──────────────────────────────────────────────────────────────────

  it('returns empty array for identical configs', () => {
    const diffs = calc.diff({ model: 'sonnet' }, { model: 'sonnet' });
    assert.deepEqual(diffs, []);
  });

  it('returns empty array for two empty configs', () => {
    assert.deepEqual(calc.diff({}, {}), []);
  });

  // ── added ────────────────────────────────────────────────────────────────────

  it('detects added key', () => {
    const diffs = calc.diff({}, { model: 'haiku' });
    assert.equal(diffs.length, 1);
    assert.equal(diffs[0].type, DiffType.Added);
    assert.equal(diffs[0].key, 'model');
    assert.equal(diffs[0].newValue, 'haiku');
  });

  // ── removed ──────────────────────────────────────────────────────────────────

  it('detects removed key', () => {
    const diffs = calc.diff({ debug: true }, {});
    assert.equal(diffs.length, 1);
    assert.equal(diffs[0].type, DiffType.Removed);
    assert.equal(diffs[0].key, 'debug');
    assert.equal(diffs[0].oldValue, true);
  });

  // ── changed ──────────────────────────────────────────────────────────────────

  it('detects changed value', () => {
    const diffs = calc.diff({ maxTokens: 1000 }, { maxTokens: 2000 });
    assert.equal(diffs.length, 1);
    assert.equal(diffs[0].type, DiffType.Changed);
    assert.equal(diffs[0].oldValue, 1000);
    assert.equal(diffs[0].newValue, 2000);
  });

  it('detects string value change', () => {
    const diffs = calc.diff({ model: 'haiku' }, { model: 'opus' });
    assert.equal(diffs[0].type, DiffType.Changed);
    assert.equal(diffs[0].oldValue, 'haiku');
    assert.equal(diffs[0].newValue, 'opus');
  });

  // ── nested ───────────────────────────────────────────────────────────────────

  it('detects nested key change using dot notation', () => {
    const old = { permissions: { defaultMode: 'default' } };
    const next = { permissions: { defaultMode: 'acceptEdits' } };
    const diffs = calc.diff(old, next);
    assert.ok(diffs.some((d) => d.key === 'permissions.defaultMode'));
  });

  it('detects added nested key', () => {
    const old = { permissions: {} };
    const next = { permissions: { deny: ['Bash(rm:*)'] } };
    const diffs = calc.diff(old, next);
    assert.ok(diffs.some((d) => d.type === DiffType.Added && d.key === 'permissions.deny'));
  });

  // ── multiple diffs ───────────────────────────────────────────────────────────

  it('returns multiple diffs for multiple changes', () => {
    const old = { a: 1, b: 2, c: 3 };
    const next = { a: 1, b: 99, d: 4 };
    const diffs = calc.diff(old, next);
    // b changed, c removed, d added
    assert.equal(diffs.length, 3);
  });

  // ── hasDiff ──────────────────────────────────────────────────────────────────

  it('hasDiff returns false for identical configs', () => {
    assert.equal(calc.hasDiff({ x: 1 }, { x: 1 }), false);
  });

  it('hasDiff returns true when configs differ', () => {
    assert.equal(calc.hasDiff({ x: 1 }, { x: 2 }), true);
  });

  // ── summary ──────────────────────────────────────────────────────────────────

  it('summary reports counts by diff type', () => {
    const old = { a: 1, b: 2 };
    const next = { a: 99, c: 3 };
    const summary = calc.summary(old, next);
    assert.equal(summary.changed, 1);
    assert.equal(summary.added, 1);
    assert.equal(summary.removed, 1);
  });
});
