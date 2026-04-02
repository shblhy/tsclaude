/**
 * 会话状态快照管理器（Checkpoint）
 *
 * 提供会话中间状态的保存、加载和管理功能。
 * 用于：
 * 1. 在重要节点保存会话状态（如完成某个功能后）
 * 2. 回滚到之前的对话状态
 * 3. 多分支会话（fork）的基础
 *
 * 存储格式：每个快照一个 JSON 文件
 * 路径格式：{checkpointDir}/{sessionId}/{checkpointId}.json
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as crypto from 'node:crypto';

/** 消息格式（简化版，兼容 Anthropic SDK MessageParam） */
interface Message {
  role: 'user' | 'assistant';
  content: string;
}

/** 会话快照 */
export interface SessionCheckpoint {
  /** 快照唯一 ID */
  id: string;
  /** 所属会话 ID */
  sessionId: string;
  /** 创建时间戳（Unix ms） */
  timestamp: number;
  /** 消息数量 */
  messageCount: number;
  /** 可选标签（描述这个快照的意义） */
  label?: string;
  /** 消息列表 */
  messages: Message[];
}

/** 快照元数据（不含消息，用于列表显示） */
export type CheckpointMeta = Omit<SessionCheckpoint, 'messages'>;

/**
 * 会话状态快照管理器
 *
 * 用法：
 * ```ts
 * const manager = new SessionCheckpointManager('~/.tsclaude/checkpoints');
 * const cp = manager.save('my-session', messages, { label: '功能完成' });
 * const restored = manager.load(cp.id);
 * ```
 */
export class SessionCheckpointManager {
  private readonly baseDir: string;

  constructor(baseDir: string) {
    this.baseDir = baseDir;
    if (!fs.existsSync(baseDir)) {
      fs.mkdirSync(baseDir, { recursive: true });
    }
  }

  /**
   * 保存会话快照到磁盘
   *
   * @param sessionId 会话 ID
   * @param messages 当前消息列表
   * @param options 可选元数据（label 等）
   * @returns 创建的快照信息
   */
  save(
    sessionId: string,
    messages: Message[],
    options?: { label?: string },
  ): SessionCheckpoint {
    const id = this._generateId();
    const checkpoint: SessionCheckpoint = {
      id,
      sessionId,
      timestamp: Date.now(),
      messageCount: messages.length,
      label: options?.label,
      messages: messages.map(m => ({ ...m })),
    };

    const sessionDir = this._sessionDir(sessionId);
    if (!fs.existsSync(sessionDir)) {
      fs.mkdirSync(sessionDir, { recursive: true });
    }

    const filePath = path.join(sessionDir, `${id}.json`);
    fs.writeFileSync(filePath, JSON.stringify(checkpoint, null, 2), 'utf-8');

    return checkpoint;
  }

  /**
   * 从磁盘加载快照
   *
   * @param checkpointId 快照 ID
   * @returns 快照，若不存在则返回 null
   */
  load(checkpointId: string): SessionCheckpoint | null {
    // 搜索所有 session 目录
    try {
      const sessionDirs = fs.readdirSync(this.baseDir);
      for (const dir of sessionDirs) {
        const filePath = path.join(this.baseDir, dir, `${checkpointId}.json`);
        if (fs.existsSync(filePath)) {
          const content = fs.readFileSync(filePath, 'utf-8');
          return JSON.parse(content) as SessionCheckpoint;
        }
      }
    } catch { /* 忽略读取错误 */ }
    return null;
  }

  /**
   * 列出指定会话的所有快照（按时间倒序）
   *
   * @param sessionId 会话 ID
   * @returns 快照元数据列表（不含消息）
   */
  list(sessionId: string): CheckpointMeta[] {
    const sessionDir = this._sessionDir(sessionId);
    if (!fs.existsSync(sessionDir)) return [];

    try {
      const files = fs.readdirSync(sessionDir)
        .filter(f => f.endsWith('.json'));

      const metas: CheckpointMeta[] = [];
      for (const file of files) {
        try {
          const content = fs.readFileSync(path.join(sessionDir, file), 'utf-8');
          const cp = JSON.parse(content) as SessionCheckpoint;
          // 返回不含 messages 的元数据
          const { messages: _msgs, ...meta } = cp;
          metas.push(meta);
        } catch { /* 跳过损坏文件 */ }
      }

      // 按时间倒序
      return metas.sort((a, b) => b.timestamp - a.timestamp);
    } catch {
      return [];
    }
  }

  /**
   * 获取指定会话的最新快照
   *
   * @param sessionId 会话 ID
   * @returns 最新快照，若无则返回 null
   */
  getLatest(sessionId: string): SessionCheckpoint | null {
    const metas = this.list(sessionId);
    if (metas.length === 0) return null;
    return this.load(metas[0]!.id);
  }

  /**
   * 删除快照
   *
   * @param checkpointId 快照 ID
   */
  delete(checkpointId: string): void {
    try {
      const sessionDirs = fs.readdirSync(this.baseDir);
      for (const dir of sessionDirs) {
        const filePath = path.join(this.baseDir, dir, `${checkpointId}.json`);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          return;
        }
      }
    } catch { /* 忽略错误 */ }
  }

  /** 生成随机 checkpoint ID */
  private _generateId(): string {
    return crypto.randomBytes(6).toString('hex');
  }

  /** 获取 session 子目录路径 */
  private _sessionDir(sessionId: string): string {
    // 清理 sessionId 中的非法字符
    const safe = sessionId.replace(/[^a-zA-Z0-9_-]/g, '_');
    return path.join(this.baseDir, safe);
  }
}
