/**
 * SessionPersistence - 会话持久化
 *
 * 对应 Claude Code 的 src/utils/sessionStorage.ts
 * 使用 JSONL 格式存储会话历史
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import { randomUUID } from 'crypto';

export interface Message {
  role: string;
  content: string | any[];
}

export class SessionPersistence {
  constructor(private sessionDir: string) {}

  /**
   * 创建新会话
   */
  async createSession(): Promise<string> {
    const sessionId = randomUUID();
    await fs.mkdir(this.sessionDir, { recursive: true });

    const sessionPath = this.getSessionPath(sessionId);
    await fs.writeFile(sessionPath, '', 'utf-8');

    return sessionId;
  }

  /**
   * 追加消息到会话
   */
  async appendMessage(sessionId: string, message: Message): Promise<void> {
    const sessionPath = this.getSessionPath(sessionId);
    const line = JSON.stringify(message) + '\n';
    await fs.appendFile(sessionPath, line, 'utf-8');
  }

  /**
   * 加载会话
   */
  async loadSession(sessionId: string): Promise<Message[]> {
    const sessionPath = this.getSessionPath(sessionId);

    try {
      const content = await fs.readFile(sessionPath, 'utf-8');
      const lines = content.trim().split('\n').filter(l => l);
      return lines.map(line => JSON.parse(line));
    } catch (err: any) {
      if (err.code === 'ENOENT') {
        return [];
      }
      throw err;
    }
  }

  /**
   * 列出所有会话
   */
  async listSessions(): Promise<string[]> {
    try {
      const files = await fs.readdir(this.sessionDir);
      return files
        .filter(f => f.endsWith('.jsonl'))
        .map(f => f.replace('.jsonl', ''));
    } catch (err: any) {
      if (err.code === 'ENOENT') {
        return [];
      }
      throw err;
    }
  }

  /**
   * 删除会话
   */
  async deleteSession(sessionId: string): Promise<void> {
    const sessionPath = this.getSessionPath(sessionId);
    await fs.unlink(sessionPath);
  }

  /**
   * 获取会话文件路径
   */
  private getSessionPath(sessionId: string): string {
    return path.join(this.sessionDir, `${sessionId}.jsonl`);
  }
}
