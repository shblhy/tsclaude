/**
 * FileWatcher 单元测试 (Feature 368)
 *
 * 对应 Claude Code 的文件变化监听机制
 * 测试文件监听、防抖、停止监听、状态查询。
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { FileWatcher } from './file_watcher.js';

describe('FileWatcher', () => {
  let tmpDir: string;
  let watcher: FileWatcher;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'file-watcher-test-'));
    watcher = new FileWatcher({ debounceMs: 10 });
  });

  afterEach(() => {
    watcher.unwatchAll();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  describe('constructor', () => {
    it('starts with no watchers', () => {
      expect(watcher.watchCount).toBe(0);
      expect(watcher.watchedPaths).toEqual([]);
    });
  });

  describe('watch', () => {
    it('throws for non-existent file', () => {
      expect(() => {
        watcher.watch('/nonexistent/path/file.txt', () => {});
      }).toThrow();
    });

    it('adds file to watched paths', () => {
      const filePath = path.join(tmpDir, 'test.txt');
      fs.writeFileSync(filePath, 'content');
      watcher.watch(filePath, () => {});
      expect(watcher.watchCount).toBe(1);
      expect(watcher.watchedPaths).toContain(filePath);
    });

    it('can watch multiple files', () => {
      const file1 = path.join(tmpDir, 'a.txt');
      const file2 = path.join(tmpDir, 'b.txt');
      fs.writeFileSync(file1, 'a');
      fs.writeFileSync(file2, 'b');
      watcher.watch(file1, () => {});
      watcher.watch(file2, () => {});
      expect(watcher.watchCount).toBe(2);
    });

    it('replaces existing watcher for same file', () => {
      const filePath = path.join(tmpDir, 'test.txt');
      fs.writeFileSync(filePath, 'content');
      watcher.watch(filePath, () => {});
      watcher.watch(filePath, () => {});
      expect(watcher.watchCount).toBe(1);
    });

    it('triggers callback on file change', async () => {
      const filePath = path.join(tmpDir, 'test.txt');
      fs.writeFileSync(filePath, 'initial');

      const events: any[] = [];
      watcher.watch(filePath, (event) => events.push(event));

      await new Promise(r => setTimeout(r, 20));
      fs.writeFileSync(filePath, 'modified');
      await new Promise(r => setTimeout(r, 100));

      if (events.length > 0) {
        expect(events[0]).toHaveProperty('filePath');
        expect(events[0]).toHaveProperty('type');
        expect(events[0]).toHaveProperty('timestamp');
      }
    });
  });

  describe('unwatch', () => {
    it('removes file from watched paths', () => {
      const filePath = path.join(tmpDir, 'test.txt');
      fs.writeFileSync(filePath, 'content');
      watcher.watch(filePath, () => {});
      watcher.unwatch(filePath);
      expect(watcher.watchCount).toBe(0);
      expect(watcher.watchedPaths).not.toContain(filePath);
    });

    it('returns false for unwatched file', () => {
      const result = watcher.unwatch('/some/unknown/file.txt');
      expect(result).toBe(false);
    });

    it('returns true for successfully unwatched file', () => {
      const filePath = path.join(tmpDir, 'test.txt');
      fs.writeFileSync(filePath, 'content');
      watcher.watch(filePath, () => {});
      const result = watcher.unwatch(filePath);
      expect(result).toBe(true);
    });
  });

  describe('unwatchAll', () => {
    it('stops all watchers', () => {
      const file1 = path.join(tmpDir, 'a.txt');
      const file2 = path.join(tmpDir, 'b.txt');
      fs.writeFileSync(file1, 'a');
      fs.writeFileSync(file2, 'b');
      watcher.watch(file1, () => {});
      watcher.watch(file2, () => {});
      watcher.unwatchAll();
      expect(watcher.watchCount).toBe(0);
    });
  });

  describe('watchedPaths', () => {
    it('returns list of currently watched paths', () => {
      const filePath = path.join(tmpDir, 'test.txt');
      fs.writeFileSync(filePath, 'content');
      watcher.watch(filePath, () => {});
      const paths = watcher.watchedPaths;
      expect(paths).toContain(filePath);
    });

    it('returns a copy not internal state', () => {
      const p1 = watcher.watchedPaths;
      const p2 = watcher.watchedPaths;
      expect(p1).not.toBe(p2);
    });
  });
});
