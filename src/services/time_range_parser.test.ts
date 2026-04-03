/**
 * TDD: TimeRangeParser 测试
 *
 * 覆盖：
 * - parse "last N days" 计算范围
 * - parse "last N hours" 计算范围
 * - parse "last N minutes" 计算范围
 * - parse "last N weeks" 计算范围
 * - parse "last week" 快捷方式
 * - parse "last month" 快捷方式
 * - parse "last year" 快捷方式
 * - parse "today" 从今日 0 点到现在
 * - parse "yesterday" 昨日全天
 * - parse "this month" 从月初到现在
 * - parse "this year" 从年初到现在
 * - parse 未知表达式返回 null
 * - parse 大小写不敏感
 * - end >= start 对所有有效表达式成立
 */
import { describe, it, expect } from 'vitest';
import { TimeRangeParser } from './time_range_parser';

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

describe('TimeRangeParser.parse', () => {
  it('returns null for unknown expression', () => {
    expect(TimeRangeParser.parse('tomorrow')).toBeNull();
    expect(TimeRangeParser.parse('')).toBeNull();
    expect(TimeRangeParser.parse('next week')).toBeNull();
  });

  it('parse "last 3 days" returns ~3 day range', () => {
    const before = Date.now();
    const range = TimeRangeParser.parse('last 3 days');
    const after = Date.now();
    expect(range).not.toBeNull();
    expect(range!.end).toBeGreaterThanOrEqual(before);
    expect(range!.end).toBeLessThanOrEqual(after);
    const expectedDuration = 3 * DAY_MS;
    expect(range!.end - range!.start).toBeCloseTo(expectedDuration, -2);
  });

  it('parse "last 2 hours" returns ~2 hour range', () => {
    const range = TimeRangeParser.parse('last 2 hours');
    expect(range).not.toBeNull();
    expect(range!.end - range!.start).toBeCloseTo(2 * HOUR_MS, -2);
  });

  it('parse "last 30 minutes" returns ~30 min range', () => {
    const range = TimeRangeParser.parse('last 30 minutes');
    expect(range).not.toBeNull();
    expect(range!.end - range!.start).toBeCloseTo(30 * MINUTE_MS, -2);
  });

  it('parse "last 2 weeks" returns ~14 day range', () => {
    const range = TimeRangeParser.parse('last 2 weeks');
    expect(range).not.toBeNull();
    expect(range!.end - range!.start).toBeCloseTo(14 * DAY_MS, -2);
  });

  it('parse singular "last 1 day" works', () => {
    const range = TimeRangeParser.parse('last 1 day');
    expect(range).not.toBeNull();
    expect(range!.end - range!.start).toBeCloseTo(DAY_MS, -2);
  });

  it('parse "last week" returns 7 day range', () => {
    const range = TimeRangeParser.parse('last week');
    expect(range).not.toBeNull();
    expect(range!.end - range!.start).toBeCloseTo(7 * DAY_MS, -2);
  });

  it('parse "last month" returns 30 day range', () => {
    const range = TimeRangeParser.parse('last month');
    expect(range).not.toBeNull();
    expect(range!.end - range!.start).toBeCloseTo(30 * DAY_MS, -2);
  });

  it('parse "last year" returns 365 day range', () => {
    const range = TimeRangeParser.parse('last year');
    expect(range).not.toBeNull();
    expect(range!.end - range!.start).toBeCloseTo(365 * DAY_MS, -2);
  });

  it('parse "today" start is today at midnight', () => {
    const range = TimeRangeParser.parse('today');
    expect(range).not.toBeNull();
    const startDate = new Date(range!.start);
    expect(startDate.getHours()).toBe(0);
    expect(startDate.getMinutes()).toBe(0);
    expect(startDate.getSeconds()).toBe(0);
  });

  it('parse "yesterday" spans exactly one day', () => {
    const range = TimeRangeParser.parse('yesterday');
    expect(range).not.toBeNull();
    // yesterday spans 23:59:59.999 hours
    expect(range!.end - range!.start).toBeCloseTo(DAY_MS, -2);
  });

  it('parse "this month" start is first day of month', () => {
    const range = TimeRangeParser.parse('this month');
    expect(range).not.toBeNull();
    const startDate = new Date(range!.start);
    expect(startDate.getDate()).toBe(1);
    expect(startDate.getHours()).toBe(0);
  });

  it('parse "this year" start is Jan 1', () => {
    const range = TimeRangeParser.parse('this year');
    expect(range).not.toBeNull();
    const startDate = new Date(range!.start);
    expect(startDate.getMonth()).toBe(0); // January
    expect(startDate.getDate()).toBe(1);
  });

  it('case insensitive - LAST WEEK', () => {
    const range = TimeRangeParser.parse('LAST WEEK');
    expect(range).not.toBeNull();
  });

  it('case insensitive - TODAY', () => {
    const range = TimeRangeParser.parse('TODAY');
    expect(range).not.toBeNull();
  });

  it('end >= start for all valid expressions', () => {
    const expressions = [
      'last 1 day',
      'last 2 hours',
      'last week',
      'last month',
      'last year',
      'today',
      'yesterday',
      'this month',
      'this year',
    ];
    for (const expr of expressions) {
      const range = TimeRangeParser.parse(expr);
      expect(range).not.toBeNull();
      expect(range!.end).toBeGreaterThanOrEqual(range!.start);
    }
  });
});
