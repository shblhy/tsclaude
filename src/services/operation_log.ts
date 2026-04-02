/**
 * 第3层：业务逻辑层 - 文件操作审计日志
 *
 * 记录所有文件操作（read/write/edit/delete），支持：
 * - 按文件/类型过滤
 * - 修改文件列表提取
 * - 操作统计
 * - 格式化摘要
 */

/** 操作类型 */
export type OperationType = 'read' | 'write' | 'edit' | 'delete';

/** 单条操作记录 */
export interface FileOperation {
  type: OperationType;
  path: string;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

/** 操作统计 */
export interface OperationStats {
  read: number;
  write: number;
  edit: number;
  delete: number;
  total: number;
}

const WRITE_TYPES = new Set<OperationType>(['write', 'edit', 'delete']);

export class OperationLog {
  private _entries: FileOperation[] = [];
  private maxSize: number;

  constructor(maxSize: number = 1000) {
    this.maxSize = maxSize;
  }

  /** 记录一条文件操作 */
  record(type: OperationType, path: string, metadata?: Record<string, unknown>): void {
    this._entries.push({
      type,
      path,
      timestamp: Date.now(),
      metadata,
    });
    // 超出限制时移除最旧的
    while (this._entries.length > this.maxSize) {
      this._entries.shift();
    }
  }

  /** 总操作数 */
  count(): number {
    return this._entries.length;
  }

  /** 获取所有操作记录的副本 */
  entries(): FileOperation[] {
    return this._entries.map(e => ({ ...e }));
  }

  /** 获取最后 N 条记录 */
  last(n: number): FileOperation[] {
    return this._entries.slice(-n).map(e => ({ ...e }));
  }

  /** 按文件路径过滤 */
  forFile(path: string): FileOperation[] {
    return this._entries.filter(e => e.path === path);
  }

  /** 按操作类型过滤 */
  byType(type: OperationType): FileOperation[] {
    return this._entries.filter(e => e.type === type);
  }

  /** 获取被修改过的文件列表（去重） */
  modifiedFiles(): string[] {
    const files = new Set<string>();
    for (const e of this._entries) {
      if (WRITE_TYPES.has(e.type)) {
        files.add(e.path);
      }
    }
    return [...files];
  }

  /** 操作统计 */
  stats(): OperationStats {
    const s = { read: 0, write: 0, edit: 0, delete: 0, total: 0 };
    for (const e of this._entries) {
      s[e.type]++;
      s.total++;
    }
    return s;
  }

  /** 清空日志 */
  clear(): void {
    this._entries = [];
  }

  /** 格式化摘要 */
  formatSummary(): string {
    if (this._entries.length === 0) {
      return '文件操作日志：暂无记录';
    }

    const s = this.stats();
    const modified = this.modifiedFiles();

    const lines: string[] = [];
    lines.push(`文件操作日志（共 ${s.total} 次）`);
    lines.push(`  读取: ${s.read} 次 | 写入: ${s.write} 次 | 编辑: ${s.edit} 次 | 删除: ${s.delete} 次`);

    if (modified.length > 0) {
      lines.push('');
      lines.push('修改过的文件:');
      for (const f of modified.slice(0, 20)) {
        lines.push(`  - ${f}`);
      }
      if (modified.length > 20) {
        lines.push(`  ... 及其他 ${modified.length - 20} 个文件`);
      }
    }

    return lines.join('\n');
  }
}
