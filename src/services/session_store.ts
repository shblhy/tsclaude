/**
 * 第3层：服务层 - 会话持久化
 *
 * 对应 Claude Code 的会话存储机制
 * 将对话历史保存到 ~/.tsclaude/sessions/ 目录
 * 每个会话一个 JSONL 文件（每行一条消息）
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import * as crypto from 'node:crypto';
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';

const DEFAULT_SESSIONS_DIR = path.join(os.homedir(), '.tsclaude', 'sessions');

export interface SessionMeta {
  id: string;
  cwd: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  firstUserMessage: string;
  tags?: string[];
}

export class SessionStore {
  private sessionId: string;
  private sessionDir: string;
  private cwd: string;
  private sessionTags: Set<string> = new Set();

  constructor(cwd: string, sessionId?: string, sessionsDir?: string) {
    this.cwd = cwd;
    this.sessionId = sessionId || crypto.randomUUID().slice(0, 8);
    this.sessionDir = sessionsDir || DEFAULT_SESSIONS_DIR;
    if (!fs.existsSync(this.sessionDir)) {
      fs.mkdirSync(this.sessionDir, { recursive: true });
    }
  }

  get id(): string { return this.sessionId; }

  /** 保存当前对话到 JSONL 文件 */
  save(messages: MessageParam[]): void {
    if (messages.length === 0) return;

    const filePath = this.filePath();
    const meta: SessionMeta = {
      id: this.sessionId,
      cwd: this.cwd,
      createdAt: this.readMeta()?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messageCount: messages.length,
      firstUserMessage: this.extractFirstUser(messages),
      tags: this.sessionTags.size > 0 ? [...this.sessionTags] : undefined,
    };

    // 第一行是元数据，后续每行一条消息
    const lines = [JSON.stringify(meta)];
    for (const msg of messages) {
      lines.push(JSON.stringify(msg));
    }
    fs.writeFileSync(filePath, lines.join('\n') + '\n', 'utf-8');
  }

  /** 加载当前会话 */
  load(): MessageParam[] | null {
    return this.loadById(this.sessionId);
  }

  /** 按 ID 加载指定会话 */
  loadById(id: string): MessageParam[] | null {
    const fp = path.join(this.sessionDir, `${id}.jsonl`);
    try {
      if (!fs.existsSync(fp)) return null;
      const lines = fs.readFileSync(fp, 'utf-8').trim().split('\n');
      if (lines.length < 2) return null;
      // 跳过第一行元数据，解析消息
      return lines.slice(1).map(l => JSON.parse(l) as MessageParam);
    } catch {
      return null;
    }
  }

  /** 获取当前会话的元数据 */
  info(): SessionMeta | null {
    return this.readMeta();
  }

  /** 列出所有会话（按更新时间倒序） */
  listAll(): SessionMeta[] {
    const results: SessionMeta[] = [];
    try {
      const files = fs.readdirSync(this.sessionDir)
        .filter(f => f.endsWith('.jsonl'));
      for (const file of files) {
        try {
          const fp = path.join(this.sessionDir, file);
          const firstLine = fs.readFileSync(fp, 'utf-8').split('\n')[0];
          const meta = JSON.parse(firstLine) as SessionMeta;
          results.push(meta);
        } catch { /* skip corrupt files */ }
      }
    } catch { /* dir not exist */ }
    return results.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  /** 加载最近一次会话（用于 --continue） */
  loadLatest(): { messages: MessageParam[]; meta: SessionMeta } | null {
    const all = this.listAll();
    if (all.length === 0) return null;
    const latest = all[0];
    const messages = this.loadById(latest.id);
    if (!messages) return null;
    this.sessionId = latest.id; // 切换到该会话
    return { messages, meta: latest };
  }

  /** 切换到指定会话 */
  switchTo(id: string): boolean {
    const messages = this.loadById(id);
    if (!messages) return false;
    this.sessionId = id;
    return true;
  }

  private filePath(): string {
    return path.join(this.sessionDir, `${this.sessionId}.jsonl`);
  }

  private readMeta(): SessionMeta | null {
    try {
      const fp = this.filePath();
      if (!fs.existsSync(fp)) return null;
      const firstLine = fs.readFileSync(fp, 'utf-8').split('\n')[0];
      return JSON.parse(firstLine) as SessionMeta;
    } catch {
      return null;
    }
  }

  private extractFirstUser(messages: MessageParam[]): string {
    for (const msg of messages) {
      if (msg.role === 'user' && typeof msg.content === 'string') {
        return msg.content.slice(0, 80);
      }
    }
    return '';
  }

  /** 标签管理 */
  addTag(tag: string): boolean {
    if (this.sessionTags.has(tag)) return false;
    this.sessionTags.add(tag);
    return true;
  }

  removeTag(tag: string): boolean {
    return this.sessionTags.delete(tag);
  }

  getTags(): string[] {
    return [...this.sessionTags];
  }

  hasTag(tag: string): boolean {
    return this.sessionTags.has(tag);
  }

  /** 从元数据恢复标签 */
  loadTags(): void {
    const meta = this.readMeta();
    if (meta?.tags) {
      this.sessionTags = new Set(meta.tags);
    }
  }
}
