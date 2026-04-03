import { describe, it, expect } from 'vitest';
import { OperationLog } from './operation_log';

describe('OperationLog', () => {
  describe('record/count', () => {
    it('starts-empty', () => {
      expect(new OperationLog().count()).toBe(0);
    });
    it('increments-on-record', () => {
      const log = new OperationLog();
      log.record('read', '/file.ts');
      expect(log.count()).toBe(1);
    });
    it('accumulates', () => {
      const log = new OperationLog();
      log.record('read', '/a.ts');
      log.record('write', '/b.ts');
      log.record('edit', '/c.ts');
      expect(log.count()).toBe(3);
    });
  });

  describe('entries', () => {
    it('returns-copy', () => {
      const log = new OperationLog();
      log.record('read', '/x.ts');
      const e = log.entries();
      expect(e.length).toBe(1);
      expect(e[0].path).toBe('/x.ts');
      expect(e[0].type).toBe('read');
    });
    it('has-timestamp', () => {
      const log = new OperationLog();
      log.record('write', '/y.ts');
      expect(log.entries()[0].timestamp).toBeGreaterThan(0);
    });
    it('stores-metadata', () => {
      const log = new OperationLog();
      log.record('edit', '/z.ts', { size: 100 });
      expect(log.entries()[0].metadata?.size).toBe(100);
    });
  });

  describe('last', () => {
    it('returns-last-n', () => {
      const log = new OperationLog();
      log.record('read', '/a');
      log.record('read', '/b');
      log.record('read', '/c');
      const last = log.last(2);
      expect(last.length).toBe(2);
      expect(last[0].path).toBe('/b');
      expect(last[1].path).toBe('/c');
    });
  });

  describe('forFile/byType', () => {
    it('forFile-matches', () => {
      const log = new OperationLog();
      log.record('read', '/x.ts');
      log.record('write', '/y.ts');
      expect(log.forFile('/x.ts').length).toBe(1);
    });
    it('byType-matches', () => {
      const log = new OperationLog();
      log.record('read', '/a');
      log.record('write', '/b');
      log.record('read', '/c');
      expect(log.byType('read').length).toBe(2);
    });
  });

  describe('modifiedFiles', () => {
    it('includes-write-edit-delete', () => {
      const log = new OperationLog();
      log.record('write', '/w.ts');
      log.record('edit', '/e.ts');
      log.record('delete', '/d.ts');
      log.record('read', '/r.ts');
      const files = log.modifiedFiles();
      expect(files).toContain('/w.ts');
      expect(files).toContain('/e.ts');
      expect(files).toContain('/d.ts');
      expect(files).not.toContain('/r.ts');
    });
    it('deduplicates', () => {
      const log = new OperationLog();
      log.record('write', '/x.ts');
      log.record('write', '/x.ts');
      expect(log.modifiedFiles().length).toBe(1);
    });
  });

  describe('stats', () => {
    it('zeros-initially', () => {
      const s = new OperationLog().stats();
      expect(s.total).toBe(0);
      expect(s.read).toBe(0);
    });
    it('counts-by-type', () => {
      const log = new OperationLog();
      log.record('read', '/a');
      log.record('read', '/b');
      log.record('write', '/c');
      const s = log.stats();
      expect(s.read).toBe(2);
      expect(s.write).toBe(1);
      expect(s.total).toBe(3);
    });
  });

  describe('clear', () => {
    it('empties-all', () => {
      const log = new OperationLog();
      log.record('read', '/a');
      log.clear();
      expect(log.count()).toBe(0);
    });
  });

  describe('maxSize', () => {
    it('evicts-oldest-when-full', () => {
      const log = new OperationLog(3);
      log.record('read', '/1');
      log.record('read', '/2');
      log.record('read', '/3');
      log.record('read', '/4');
      expect(log.count()).toBe(3);
      expect(log.entries()[0].path).toBe('/2');
    });
  });

  describe('formatSummary', () => {
    it('empty-message', () => {
      expect(new OperationLog().formatSummary()).toContain('暂无');
    });
    it('shows-total', () => {
      const log = new OperationLog();
      log.record('read', '/a');
      expect(log.formatSummary()).toContain('1');
    });
    it('shows-modified-files', () => {
      const log = new OperationLog();
      log.record('write', '/modified.ts');
      expect(log.formatSummary()).toContain('/modified.ts');
    });
  });
});
