/**
 * TDD 测试：ErrorContextAggregator
 *
 * 对应 Claude Code 的 error_context_enricher.ts
 * 汇总多个错误上下文，生成用于 Bug Report / 诊断的聚合视图
 */
import { describe, it, expect } from 'vitest';
import {
  ErrorContextAggregator,
  ErrorSeverity,
  type ErrorEntry,
} from './error_context_aggregator.js';

describe('ErrorContextAggregator', () => {
  // ── addError ───────────────────────────────────────────────────────────────

  it('addError increments errorCount', () => {
    const agg = new ErrorContextAggregator();
    agg.addError(new Error('something went wrong'), { source: 'api' });
    expect(agg.errorCount).toBe(1);
  });

  it('addError stores message and context', () => {
    const agg = new ErrorContextAggregator();
    agg.addError(new Error('boom'), { source: 'tool', toolName: 'Bash' });
    const entries = agg.entries();
    expect(entries[0].message).toBe('boom');
    expect(entries[0].context['source']).toBe('tool');
    expect(entries[0].context['toolName']).toBe('Bash');
  });

  it('entries returns in insertion order', () => {
    const agg = new ErrorContextAggregator();
    agg.addError(new Error('first'), {});
    agg.addError(new Error('second'), {});
    const msgs = agg.entries().map((e) => e.message);
    expect(msgs[0]).toBe('first');
    expect(msgs[1]).toBe('second');
  });

  // ── severity ───────────────────────────────────────────────────────────────

  it('default severity is ERROR', () => {
    const agg = new ErrorContextAggregator();
    agg.addError(new Error('x'), {});
    expect(agg.entries()[0].severity).toBe(ErrorSeverity.ERROR);
  });

  it('accepts custom severity', () => {
    const agg = new ErrorContextAggregator();
    agg.addError(new Error('warn'), {}, ErrorSeverity.WARNING);
    expect(agg.entries()[0].severity).toBe(ErrorSeverity.WARNING);
  });

  it('critical error can be recorded', () => {
    const agg = new ErrorContextAggregator();
    agg.addError(new Error('crit'), {}, ErrorSeverity.CRITICAL);
    expect(agg.entries()[0].severity).toBe(ErrorSeverity.CRITICAL);
  });

  // ── hasCritical ────────────────────────────────────────────────────────────

  it('hasCritical returns false when no critical errors', () => {
    const agg = new ErrorContextAggregator();
    agg.addError(new Error('err'), {});
    expect(agg.hasCritical).toBe(false);
  });

  it('hasCritical returns true when any critical error present', () => {
    const agg = new ErrorContextAggregator();
    agg.addError(new Error('err'), {});
    agg.addError(new Error('crit'), {}, ErrorSeverity.CRITICAL);
    expect(agg.hasCritical).toBe(true);
  });

  // ── filterBySeverity ──────────────────────────────────────────────────────

  it('filterBySeverity returns only matching entries', () => {
    const agg = new ErrorContextAggregator();
    agg.addError(new Error('w'), {}, ErrorSeverity.WARNING);
    agg.addError(new Error('e'), {}, ErrorSeverity.ERROR);
    agg.addError(new Error('c'), {}, ErrorSeverity.CRITICAL);
    const warnings = agg.filterBySeverity(ErrorSeverity.WARNING);
    expect(warnings).toHaveLength(1);
    expect(warnings[0].severity).toBe(ErrorSeverity.WARNING);
  });

  // ── summary ────────────────────────────────────────────────────────────────

  it('summary returns total and per-severity counts', () => {
    const agg = new ErrorContextAggregator();
    agg.addError(new Error('a'), {}, ErrorSeverity.WARNING);
    agg.addError(new Error('b'), {}, ErrorSeverity.ERROR);
    agg.addError(new Error('c'), {}, ErrorSeverity.ERROR);
    const s = agg.summary();
    expect(s.total).toBe(3);
    expect(s.warning).toBe(1);
    expect(s.error).toBe(2);
    expect(s.critical).toBe(0);
  });

  // ── clear ──────────────────────────────────────────────────────────────────

  it('clear resets all entries', () => {
    const agg = new ErrorContextAggregator();
    agg.addError(new Error('x'), {});
    agg.clear();
    expect(agg.errorCount).toBe(0);
    expect(agg.entries()).toHaveLength(0);
  });

  // ── formatReport ──────────────────────────────────────────────────────────

  it('formatReport returns non-empty string', () => {
    const agg = new ErrorContextAggregator();
    agg.addError(new Error('oops'), { source: 'test' });
    const report = agg.formatReport();
    expect(typeof report).toBe('string');
    expect(report.length).toBeGreaterThan(0);
    expect(report).toContain('oops');
  });

  it('formatReport on empty aggregator returns empty indicator', () => {
    const agg = new ErrorContextAggregator();
    const report = agg.formatReport();
    expect(report).toBe('No errors recorded.');
  });
});
