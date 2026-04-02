/**
 * 第3层：业务逻辑层 - 文件变化监听器
 *
 * 基于 fs.watch 的文件监听：
 * - 单文件/多文件监听
 * - 变化事件回调
 * - 防抖（同一文件短时间内多次变化合并）
 * - 停止监听（单个/全部）
 * - 状态查询
 */

import * as fs from 'node:fs';

export interface WatchEvent {
  filePath: string;
  type: 'change' | 'rename';
  timestamp: number;
}

type WatchCallback = (event: WatchEvent) => void;

interface WatchEntry {
  watcher: fs.FSWatcher;
  callback: WatchCallback;
  debounceTimer?: ReturnType<typeof setTimeout>;
}

export class FileWatcher {
  private watchers = new Map<string, WatchEntry>();
  private debounceMs: number;

  constructor(options: { debounceMs?: number } = {}) {
    this.debounceMs = options.debounceMs ?? 100;
  }

  /** 当前监听的文件数 */
  get watchCount(): number {
    return this.watchers.size;
  }

  /** 当前监听的路径列表 */
  get watchedPaths(): string[] {
    return [...this.watchers.keys()];
  }

  /** 监听文件变化 */
  watch(filePath: string, callback: WatchCallback): void {
    // 先验证文件存在
    if (!fs.existsSync(filePath)) {
      throw new Error(`文件不存在: ${filePath}`);
    }

    // 如果已经监听，先停止旧的
    if (this.watchers.has(filePath)) {
      this.unwatch(filePath);
    }

    const watcher = fs.watch(filePath, (eventType) => {
      const entry = this.watchers.get(filePath);
      if (!entry) return;

      // 防抖
      if (entry.debounceTimer) {
        clearTimeout(entry.debounceTimer);
      }
      entry.debounceTimer = setTimeout(() => {
        entry.callback({
          filePath,
          type: eventType === 'rename' ? 'rename' : 'change',
          timestamp: Date.now(),
        });
      }, this.debounceMs);
    });

    this.watchers.set(filePath, { watcher, callback });
  }

  /** 停止监听指定文件 */
  unwatch(filePath: string): boolean {
    const entry = this.watchers.get(filePath);
    if (!entry) return false;

    if (entry.debounceTimer) clearTimeout(entry.debounceTimer);
    entry.watcher.close();
    this.watchers.delete(filePath);
    return true;
  }

  /** 停止所有监听 */
  unwatchAll(): void {
    for (const [, entry] of this.watchers) {
      if (entry.debounceTimer) clearTimeout(entry.debounceTimer);
      entry.watcher.close();
    }
    this.watchers.clear();
  }

  /** 格式化状态 */
  formatStatus(): string {
    if (this.watchers.size === 0) {
      return '文件监听: 无活跃监听 (0 个文件)';
    }

    const paths = this.watchedPaths;
    const lines = [`文件监听: ${paths.length} 个文件`];
    for (const p of paths) {
      lines.push(`  - ${p}`);
    }
    return lines.join('\n');
  }
}
