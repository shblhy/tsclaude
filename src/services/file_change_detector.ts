/**
 * 第3层：业务逻辑层 - 文件变更检测
 *
 * 跟踪已访问文件的修改时间，检测外部变更。
 * 用于在工具执行前检查文件是否被用户/编辑器外部修改。
 *
 * 设计要点：
 * - markAccessed 记录文件的 mtime
 * - hasChanged 比较当前 mtime 与记录值
 * - getChangedFiles 批量检查所有跟踪文件
 */
import { statSync } from 'node:fs';

export class FileChangeDetector {
  /** 文件路径 → 上次访问时的 mtime（毫秒） */
  private tracked = new Map<string, number>();

  /** 标记文件已被访问，记录当前 mtime */
  markAccessed(filePath: string): void {
    const mtime = getMtime(filePath);
    this.tracked.set(filePath, mtime);
  }

  /** 检查文件是否自上次访问后被修改 */
  hasChanged(filePath: string): boolean {
    const recorded = this.tracked.get(filePath);
    if (recorded === undefined) return false;

    const current = getMtime(filePath);
    // 文件被删除（mtime=0）或 mtime 变化都算变更
    return current !== recorded;
  }

  /** 获取所有已变更的文件列表 */
  getChangedFiles(): string[] {
    const changed: string[] = [];
    for (const filePath of this.tracked.keys()) {
      if (this.hasChanged(filePath)) {
        changed.push(filePath);
      }
    }
    return changed;
  }

  /** 是否正在跟踪指定文件 */
  isTracked(filePath: string): boolean {
    return this.tracked.has(filePath);
  }

  /** 跟踪的文件数 */
  trackedCount(): number {
    return this.tracked.size;
  }

  /** 获取所有跟踪文件的路径 */
  trackedFiles(): string[] {
    return [...this.tracked.keys()];
  }

  /** 停止跟踪指定文件 */
  untrack(filePath: string): void {
    this.tracked.delete(filePath);
  }

  /** 清除所有跟踪 */
  clear(): void {
    this.tracked.clear();
  }
}

/** 获取文件的 mtime（毫秒），不存在返回 0 */
function getMtime(filePath: string): number {
  try {
    return statSync(filePath).mtimeMs;
  } catch {
    return 0;
  }
}
