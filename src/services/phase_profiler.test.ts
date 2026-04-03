import { describe, it, expect } from 'vitest';
import { PhaseProfiler } from './phase_profiler';

describe('PhaseProfiler', () => {
  describe('mark/end', () => {
    it('records-phase', () => {
      const p = new PhaseProfiler();
      p.mark('phase1');
      p.end('phase1');
      expect(p.getRecords().length).toBe(1);
      expect(p.getRecords()[0].name).toBe('phase1');
    });
    it('end-with-manual-duration', () => {
      const p = new PhaseProfiler();
      p.end('phase1', 42);
      expect(p.getRecords()[0].durationMs).toBe(42);
    });
    it('end-without-mark-uses-zero', () => {
      const p = new PhaseProfiler();
      p.end('orphan');
      expect(p.getRecords()[0].durationMs).toBe(0);
    });
    it('multiple-phases', () => {
      const p = new PhaseProfiler();
      p.end('a', 10);
      p.end('b', 20);
      expect(p.count).toBe(2);
    });
  });

  describe('measureSync', () => {
    it('returns-function-value', () => {
      const p = new PhaseProfiler();
      const result = p.measureSync('add', () => 1 + 1);
      expect(result).toBe(2);
    });
    it('records-phase', () => {
      const p = new PhaseProfiler();
      p.measureSync('calc', () => 42);
      expect(p.getRecords().length).toBe(1);
      expect(p.getRecords()[0].name).toBe('calc');
    });
  });

  describe('measureAsync', () => {
    it('returns-resolved-value', async () => {
      const p = new PhaseProfiler();
      const result = await p.measureAsync('fetch', async () => 'data');
      expect(result).toBe('data');
    });
    it('records-phase', async () => {
      const p = new PhaseProfiler();
      await p.measureAsync('async-op', async () => null);
      expect(p.count).toBe(1);
    });
  });

  describe('getTotalDuration', () => {
    it('zero-when-empty', () => {
      expect(new PhaseProfiler().getTotalDuration()).toBe(0);
    });
    it('sums-all-durations', () => {
      const p = new PhaseProfiler();
      p.end('a', 10);
      p.end('b', 20);
      p.end('c', 30);
      expect(p.getTotalDuration()).toBe(60);
    });
  });

  describe('formatReport', () => {
    it('no-data-message', () => {
      const p = new PhaseProfiler();
      expect(p.formatReport()).toContain('无');
    });
    it('includes-phase-name', () => {
      const p = new PhaseProfiler();
      p.end('my_phase', 100);
      expect(p.formatReport()).toContain('my_phase');
    });
    it('includes-total', () => {
      const p = new PhaseProfiler();
      p.end('x', 50);
      expect(p.formatReport()).toContain('总计');
    });
  });

  describe('reset', () => {
    it('clears-records', () => {
      const p = new PhaseProfiler();
      p.end('a', 1);
      p.reset();
      expect(p.count).toBe(0);
    });
    it('clears-pending', () => {
      const p = new PhaseProfiler();
      p.mark('pending');
      p.reset();
      // After reset, end without mark should produce 0 duration
      p.end('pending');
      expect(p.getRecords()[0].durationMs).toBe(0);
    });
  });
});
