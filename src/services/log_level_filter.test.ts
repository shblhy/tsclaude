/**
 * Tests for LogLevelFilter
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LogLevelFilter, LogLevel } from './log_level_filter.js';

describe('LogLevelFilter', () => {
  describe('shouldLog', () => {
    it('logs message at same level as threshold', () => {
      const filter = new LogLevelFilter(LogLevel.Info);
      assert.equal(filter.shouldLog(LogLevel.Info), true);
    });

    it('logs message above threshold', () => {
      const filter = new LogLevelFilter(LogLevel.Info);
      assert.equal(filter.shouldLog(LogLevel.Warn), true);
      assert.equal(filter.shouldLog(LogLevel.Error), true);
    });

    it('blocks message below threshold', () => {
      const filter = new LogLevelFilter(LogLevel.Info);
      assert.equal(filter.shouldLog(LogLevel.Debug), false);
      assert.equal(filter.shouldLog(LogLevel.Trace), false);
    });

    it('debug threshold allows all', () => {
      const filter = new LogLevelFilter(LogLevel.Trace);
      assert.equal(filter.shouldLog(LogLevel.Trace), true);
      assert.equal(filter.shouldLog(LogLevel.Debug), true);
      assert.equal(filter.shouldLog(LogLevel.Info), true);
      assert.equal(filter.shouldLog(LogLevel.Warn), true);
      assert.equal(filter.shouldLog(LogLevel.Error), true);
    });

    it('error threshold blocks everything except error', () => {
      const filter = new LogLevelFilter(LogLevel.Error);
      assert.equal(filter.shouldLog(LogLevel.Trace), false);
      assert.equal(filter.shouldLog(LogLevel.Debug), false);
      assert.equal(filter.shouldLog(LogLevel.Info), false);
      assert.equal(filter.shouldLog(LogLevel.Warn), false);
      assert.equal(filter.shouldLog(LogLevel.Error), true);
    });
  });

  describe('setLevel', () => {
    it('updates threshold dynamically', () => {
      const filter = new LogLevelFilter(LogLevel.Error);
      assert.equal(filter.shouldLog(LogLevel.Info), false);
      filter.setLevel(LogLevel.Debug);
      assert.equal(filter.shouldLog(LogLevel.Info), true);
    });
  });

  describe('getLevel', () => {
    it('returns current threshold', () => {
      const filter = new LogLevelFilter(LogLevel.Warn);
      assert.equal(filter.getLevel(), LogLevel.Warn);
    });

    it('returns updated threshold after setLevel', () => {
      const filter = new LogLevelFilter(LogLevel.Warn);
      filter.setLevel(LogLevel.Error);
      assert.equal(filter.getLevel(), LogLevel.Error);
    });
  });

  describe('filterEntries', () => {
    it('returns empty array for empty input', () => {
      const filter = new LogLevelFilter(LogLevel.Info);
      assert.deepEqual(filter.filterEntries([]), []);
    });

    it('filters entries below threshold', () => {
      const filter = new LogLevelFilter(LogLevel.Warn);
      const entries = [
        { level: LogLevel.Debug, message: 'debug' },
        { level: LogLevel.Info, message: 'info' },
        { level: LogLevel.Warn, message: 'warn' },
        { level: LogLevel.Error, message: 'error' },
      ];
      const result = filter.filterEntries(entries);
      assert.equal(result.length, 2);
      assert.equal(result[0].message, 'warn');
      assert.equal(result[1].message, 'error');
    });

    it('passes all entries when threshold is trace', () => {
      const filter = new LogLevelFilter(LogLevel.Trace);
      const entries = [
        { level: LogLevel.Trace, message: 'trace' },
        { level: LogLevel.Debug, message: 'debug' },
      ];
      const result = filter.filterEntries(entries);
      assert.equal(result.length, 2);
    });

    it('passes no entries when all below threshold', () => {
      const filter = new LogLevelFilter(LogLevel.Error);
      const entries = [
        { level: LogLevel.Trace, message: 't' },
        { level: LogLevel.Info, message: 'i' },
      ];
      assert.deepEqual(filter.filterEntries(entries), []);
    });
  });
});
