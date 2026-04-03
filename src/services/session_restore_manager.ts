/**
 * SessionRestoreManager - 会话恢复管理器
 *
 * 支持 --resume / --continue 标志，保存和恢复对话会话
 * 对应 Claude Code 中的会话持久化与恢复逻辑
 */

import { randomUUID } from 'node:crypto';

export interface SessionMessage {
  role: string;
  content: string;
}

export interface SaveSessionInput {
  title: string;
  messages: SessionMessage[];
}

export interface Session {
  id: string;
  title: string;
  messages: SessionMessage[];
  createdAt: Date;
}

export interface SessionListEntry {
  id: string;
  title: string;
  messageCount: number;
  createdAt: Date;
}

export interface SessionRestoreOptions {
  maxSessions?: number;
}

export class SessionRestoreManager {
  private sessions = new Map<string, Session>();
  private insertOrder: string[] = []; // oldest first
  private readonly maxSessions: number;

  constructor(options: SessionRestoreOptions = {}) {
    this.maxSessions = options.maxSessions ?? 50;
  }

  saveSession(input: SaveSessionInput): string {
    const id = randomUUID();
    const session: Session = {
      id,
      title: input.title,
      messages: [...input.messages],
      createdAt: new Date(),
    };

    // Evict oldest if at capacity
    if (this.insertOrder.length >= this.maxSessions) {
      const oldest = this.insertOrder.shift()!;
      this.sessions.delete(oldest);
    }

    this.sessions.set(id, session);
    this.insertOrder.push(id);
    return id;
  }

  loadSession(id: string): Session | null {
    return this.sessions.get(id) ?? null;
  }

  getMostRecent(): Session | null {
    if (this.insertOrder.length === 0) return null;
    const lastId = this.insertOrder[this.insertOrder.length - 1];
    return this.sessions.get(lastId) ?? null;
  }

  listSessions(): SessionListEntry[] {
    return [...this.insertOrder]
      .reverse() // most recent first
      .map(id => {
        const s = this.sessions.get(id)!;
        return {
          id: s.id,
          title: s.title,
          messageCount: s.messages.length,
          createdAt: s.createdAt,
        };
      });
  }

  deleteSession(id: string): void {
    if (!this.sessions.has(id)) return;
    this.sessions.delete(id);
    const idx = this.insertOrder.indexOf(id);
    if (idx !== -1) this.insertOrder.splice(idx, 1);
  }
}
