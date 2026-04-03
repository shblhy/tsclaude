/**
 * SessionManager - 会话管理器
 * 管理会话的创建、切换、删除和持久化
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { randomUUID } from 'node:crypto';

export class SessionManager {
  private currentSessionId: string | null = null;
  private sessionsDir: string;

  constructor(baseDir?: string) {
    this.sessionsDir = baseDir || path.join(process.cwd(), '.tsclaude', 'sessions');
    this.ensureSessionsDir();
  }

  private ensureSessionsDir(): void {
    if (!fs.existsSync(this.sessionsDir)) {
      fs.mkdirSync(this.sessionsDir, { recursive: true });
    }
  }

  createSession(): string {
    const id = randomUUID();
    const sessionDir = path.join(this.sessionsDir, id);
    fs.mkdirSync(sessionDir, { recursive: true });
    this.currentSessionId = id;
    return id;
  }

  getCurrentSessionId(): string | null {
    return this.currentSessionId;
  }

  switchSession(id: string): void {
    const sessionDir = path.join(this.sessionsDir, id);
    if (!fs.existsSync(sessionDir)) {
      throw new Error(`Session ${id} does not exist`);
    }
    this.currentSessionId = id;
  }

  listSessions(): string[] {
    if (!fs.existsSync(this.sessionsDir)) return [];
    return fs.readdirSync(this.sessionsDir).filter(name => {
      const stat = fs.statSync(path.join(this.sessionsDir, name));
      return stat.isDirectory();
    });
  }

  deleteSession(id: string): void {
    const sessionDir = path.join(this.sessionsDir, id);
    if (fs.existsSync(sessionDir)) {
      fs.rmSync(sessionDir, { recursive: true, force: true });
    }
    if (this.currentSessionId === id) {
      this.currentSessionId = null;
    }
  }
}
