/**
 * 第3层：服务层 - 目录监视器
 *
 * 监视目录中的文件变化：
 * - 递归监视子目录
 * - 文件模式过滤
 * - 防抖处理
 * - 批量事件通知
 */

import * as fs from 'node:fs';
import * as path from 'node:path';

export interface DirectoryWatchEvent {
  type: 'add' | 'change' | 'unlink';
  filePath: string;
  timestamp: number;
}

export interface DirectoryWatcherOptions {
  pattern?: string;
  debounceMs?: number;
  recursive?: boolean;
}

type WatchCallback = (event: DirectoryWatchEvent) => void;

export class DirectoryWatcher {
  private watchers = new Map<string, fs.FSWatcher>();
  private callbacks = new Map<string, WatchCallback>();
  private pattern?: RegExp;
  private debounceMs: number;
  private recursive: boolean;

  constructor(options: DirectoryWatcherOptions = {}) {
    this.debounceMs = options.debounceMs ?? 100;
    this.recursive = options.recursive ?? false;
    if (options.pattern) {
      const regex = options.pattern.replace(/\*/g, '.*').replace(/\?/g, '.');
      this.pattern = new RegExp(`^${regex}$`);
    }
  }

  watch(dirPath: string, callback: WatchCallback): void {
    if (!fs.existsSync(dirPath)) {
      throw new Error(`Directory does not exist: ${dirPath}`);
    }

    if (!fs.statSync(dirPath).isDirectory()) {
      throw new Error(`Not a directory: ${dirPath}`);
    }

    this.callbacks.set(dirPath, callback);

    const watcher = fs.watch(dirPath, { recursive: this.recursive }, (eventType, filename) => {
      if (!filename) return;

      const fullPath = path.join(dirPath, filename);

      if (this.pattern && !this.pattern.test(filename)) {
        return;
      }

      const cb = this.callbacks.get(dirPath);
      if (!cb) return;

      setTimeout(() => {
        const type = eventType === 'rename'
          ? (fs.existsSync(fullPath) ? 'add' : 'unlink')
          : 'change';

        cb({
          type,
          filePath: fullPath,
          timestamp: Date.now(),
        });
      }, this.debounceMs);
    });

    this.watchers.set(dirPath, watcher);
  }

  unwatch(dirPath: string): boolean {
    const watcher = this.watchers.get(dirPath);
    if (!watcher) return false;

    watcher.close();
    this.watchers.delete(dirPath);
    this.callbacks.delete(dirPath);
    return true;
  }

  isWatching(dirPath: string): boolean {
    return this.watchers.has(dirPath);
  }

  close(): void {
    for (const watcher of this.watchers.values()) {
      watcher.close();
    }
    this.watchers.clear();
    this.callbacks.clear();
  }
}
