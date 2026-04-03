/**
 * SessionStorage - 会话存储
 * 将会话消息持久化到文件系统
 */
import * as fs from 'node:fs';
import * as path from 'node:path';

export interface StoredMessage {
  role: string;
  content: string;
  [key: string]: unknown;
}

export class SessionStorage {
  private baseDir: string;

  constructor(baseDir?: string) {
    this.baseDir = baseDir || path.join(process.cwd(), '.tsclaude', 'sessions');
    this.ensureDir(this.baseDir);
  }

  private ensureDir(dir: string): void {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  private getSessionFile(sessionId: string): string {
    return path.join(this.baseDir, `${sessionId}.jsonl`);
  }

  saveMessages(sessionId: string, messages: StoredMessage[]): void {
    const filePath = this.getSessionFile(sessionId);
    const lines = messages.map(m => JSON.stringify(m));
    fs.writeFileSync(filePath, lines.join('\n'), 'utf-8');
  }

  loadMessages(sessionId: string): StoredMessage[] {
    const filePath = this.getSessionFile(sessionId);
    if (!fs.existsSync(filePath)) return [];
    const content = fs.readFileSync(filePath, 'utf-8').trim();
    if (!content) return [];
    return content.split('\n').filter(Boolean).map(line => JSON.parse(line));
  }

  appendMessage(sessionId: string, message: StoredMessage): void {
    const filePath = this.getSessionFile(sessionId);
    const existing = this.loadMessages(sessionId);
    existing.push(message);
    this.saveMessages(sessionId, existing);
  }

  clearSession(sessionId: string): void {
    const filePath = this.getSessionFile(sessionId);
    if (fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, '', 'utf-8');
    }
  }
}
