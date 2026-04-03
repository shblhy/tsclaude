/**
 * FileHistory 单元测试 (Feature 365)
 *
 * 对应 Claude Code 的 fileHistory.ts
 * 测试文件历史追踪、快照管理、恢复机制。
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { FileHistory } from './file_history.js';

describe('FileHistory', () => {
  let tmpDir: string;
  let history: FileHistory;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'file-history-test-'));
    history = new FileHistory(tmpDir);
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  describe('trackBeforeEdit', () => {
    it('tracks existing file before edit', () => {
      const filePath = path.join(tmpDir, 'test.txt');
      fs.writeFileSync(filePath, 'original content');
      history.trackBeforeEdit(filePath, 'turn-1');
      expect(history.getTrackedFiles()).toContain(path.resolve(filePath));
    });

    it('tracks non-existing file (marks as new)', () => {
      const filePath = path.join(tmpDir, 'new-file.txt');
      history.trackBeforeEdit(filePath, 'turn-1');
      expect(history.getTrackedFiles()).toContain(path.resolve(filePath));
    });

    it('only backs up once per turn per file', () => {
      const filePath = path.join(tmpDir, 'test.txt');
      fs.writeFileSync(filePath, 'v1');
      history.trackBeforeEdit(filePath, 'turn-1');

      // Modify content
      fs.writeFileSync(filePath, 'v2');
      // Track again in same turn - should not overwrite backup
      history.trackBeforeEdit(filePath, 'turn-1');

      history.makeSnapshot('turn-1');

      // Restore: should get v1 not v2
      history.restoreToSnapshot('turn-1');
      const restored = fs.readFileSync(filePath, 'utf-8');
      expect(restored).toBe('v1');
    });
  });

  describe('makeSnapshot and restoreToSnapshot', () => {
    it('restores file to original content', () => {
      const filePath = path.join(tmpDir, 'test.txt');
      fs.writeFileSync(filePath, 'original');

      history.trackBeforeEdit(filePath, 'turn-1');
      fs.writeFileSync(filePath, 'modified');
      history.makeSnapshot('turn-1');

      history.restoreToSnapshot('turn-1');
      expect(fs.readFileSync(filePath, 'utf-8')).toBe('original');
    });

    it('deletes newly created files on restore', () => {
      const filePath = path.join(tmpDir, 'new-file.txt');

      history.trackBeforeEdit(filePath, 'turn-1');
      fs.writeFileSync(filePath, 'new content');
      history.makeSnapshot('turn-1');

      history.restoreToSnapshot('turn-1');
      expect(fs.existsSync(filePath)).toBe(false);
    });

    it('returns list of restored files', () => {
      const filePath = path.join(tmpDir, 'test.txt');
      fs.writeFileSync(filePath, 'original');

      history.trackBeforeEdit(filePath, 'turn-1');
      fs.writeFileSync(filePath, 'modified');
      history.makeSnapshot('turn-1');

      const restored = history.restoreToSnapshot('turn-1');
      expect(restored).toContain(path.resolve(filePath));
    });

    it('returns empty array for unknown turnId', () => {
      const restored = history.restoreToSnapshot('nonexistent-turn');
      expect(restored).toEqual([]);
    });
  });

  describe('canRestore', () => {
    it('returns true after making snapshot', () => {
      history.makeSnapshot('turn-1');
      expect(history.canRestore('turn-1')).toBe(true);
    });

    it('returns false for unknown turnId', () => {
      expect(history.canRestore('unknown')).toBe(false);
    });
  });

  describe('getSnapshots', () => {
    it('returns all snapshots', () => {
      history.makeSnapshot('turn-1');
      history.makeSnapshot('turn-2');
      const snapshots = history.getSnapshots();
      expect(snapshots.length).toBe(2);
    });

    it('returns a copy not the internal array', () => {
      history.makeSnapshot('turn-1');
      const s1 = history.getSnapshots();
      const s2 = history.getSnapshots();
      expect(s1).not.toBe(s2);
    });
  });

  describe('getDiffStats', () => {
    it('returns diff stats for known snapshot', () => {
      const filePath = path.join(tmpDir, 'test.txt');
      fs.writeFileSync(filePath, 'line1\nline2');

      history.trackBeforeEdit(filePath, 'turn-1');
      fs.writeFileSync(filePath, 'line1\nline2\nline3');
      history.makeSnapshot('turn-1');

      const stats = history.getDiffStats('turn-1');
      expect(stats).not.toBeNull();
      expect(stats!.filesChanged).toContain(path.resolve(filePath));
    });

    it('returns null for unknown snapshot', () => {
      const stats = history.getDiffStats('unknown');
      expect(stats).toBeNull();
    });
  });

  describe('clear', () => {
    it('clears all tracked state', () => {
      const filePath = path.join(tmpDir, 'test.txt');
      fs.writeFileSync(filePath, 'test');
      history.trackBeforeEdit(filePath, 'turn-1');
      history.makeSnapshot('turn-1');

      history.clear();

      expect(history.getTrackedFiles().length).toBe(0);
      expect(history.getSnapshots().length).toBe(0);
      expect(history.canRestore('turn-1')).toBe(false);
    });
  });
});
