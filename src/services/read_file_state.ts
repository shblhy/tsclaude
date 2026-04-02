/**
 * 第3层：服务层 - 文件读取状态追踪
 *
 * 对应 Claude Code 的 readFileState 机制
 *
 * 核心职责：
 * - 追踪哪些文件已被 Read 工具读取
 * - Edit/Write 工具修改前检查文件是否已读
 * - 检测文件是否在读取后被外部修改
 * - 防止盲目编辑和覆盖其他人的改动
 */
import * as fs from 'node:fs';
import * as path from 'node:path';

export interface FileReadRecord {
  /** 读取时的文件内容 */
  content: string;
  /** 读取时间戳 */
  timestamp: number;
  /** 部分读取的偏移量 */
  offset?: number;
  /** 部分读取的行数限制 */
  limit?: number;
  /** 是否为部分视图 */
  isPartialView?: boolean;
}

export interface EditCheckResult {
  /** 是否允许编辑 */
  allowed: boolean;
  /** 不允许的原因 */
  reason?: 'not_read' | 'modified_since_read' | 'partial_view';
  /** 人类可读的消息 */
  message?: string;
}

export class ReadFileState {
  private records = new Map<string, FileReadRecord>();

  /** 标记文件为已读 */
  markRead(
    filePath: string,
    content: string,
    options?: { offset?: number; limit?: number },
  ): void {
    const normalized = path.resolve(filePath);
    const isPartial = options?.offset !== undefined || options?.limit !== undefined;

    this.records.set(normalized, {
      content,
      timestamp: Date.now(),
      offset: options?.offset,
      limit: options?.limit,
      isPartialView: isPartial || undefined,
    });
  }

  /** 检查文件是否已被读取 */
  hasBeenRead(filePath: string): boolean {
    return this.records.has(path.resolve(filePath));
  }

  /** 获取文件的读取记录 */
  getRecord(filePath: string): FileReadRecord | undefined {
    return this.records.get(path.resolve(filePath));
  }

  /**
   * 编辑前检查：
   * 1. 文件是否已读取
   * 2. 是否为完整读取（非部分视图）
   * 3. 文件是否在读取后被外部修改
   */
  checkBeforeEdit(filePath: string): EditCheckResult {
    const normalized = path.resolve(filePath);
    const record = this.records.get(normalized);

    // 未读取过
    if (!record) {
      return {
        allowed: false,
        reason: 'not_read',
        message: '文件尚未被读取。请先使用 Read 工具读取文件内容。',
      };
    }

    // 部分读取
    if (record.isPartialView) {
      return {
        allowed: false,
        reason: 'partial_view',
        message: '文件仅被部分读取。请完整读取文件后再编辑。',
      };
    }

    // 检查文件是否被外部修改
    try {
      if (fs.existsSync(normalized)) {
        const currentContent = fs.readFileSync(normalized, 'utf-8');
        if (currentContent !== record.content) {
          return {
            allowed: false,
            reason: 'modified_since_read',
            message: '文件在读取后已被外部修改。请重新读取后再编辑。',
          };
        }
      }
    } catch {
      // 读取失败时不阻止编辑
    }

    return { allowed: true };
  }

  /** 获取所有已读文件路径 */
  getReadFiles(): string[] {
    return [...this.records.keys()];
  }

  /** 清除所有记录 */
  clear(): void {
    this.records.clear();
  }
}
