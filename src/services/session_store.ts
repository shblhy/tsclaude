/**
 * 第3层：服务层 - 会话持久化
 *
 * 对应 Claude Code 的会话存储机制
 * 将对话历史保存到 .tsclaude/last_session.json
 * 支持恢复上次会话
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';

const SESSION_DIR  = '.tsclaude';
const SESSION_FILE = 'last_session.json';

interface SessionData {
  cwd: string;
  timestamp: string;
  messages: MessageParam[];
}

export class SessionStore {
  private filePath: string;

  constructor(cwd: string) {
    this.filePath = path.join(cwd, SESSION_DIR, SESSION_FILE);
  }

  /** 保存当前对话到磁盘 */
  save(messages: MessageParam[]): void {
    if (messages.length === 0) return;

    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const data: SessionData = {
      cwd: path.dirname(dir),
      timestamp: new Date().toISOString(),
      messages,
    };

    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2), 'utf-8');
  }

  /** 加载上次会话 */
  load(): MessageParam[] | null {
    try {
      if (!fs.existsSync(this.filePath)) return null;
      const raw = fs.readFileSync(this.filePath, 'utf-8');
      const data = JSON.parse(raw) as SessionData;
      if (!Array.isArray(data.messages) || data.messages.length === 0) return null;
      return data.messages;
    } catch {
      return null;
    }
  }

  /** 获取上次会话的摘要信息 */
  info(): { timestamp: string; messageCount: number } | null {
    try {
      if (!fs.existsSync(this.filePath)) return null;
      const raw = fs.readFileSync(this.filePath, 'utf-8');
      const data = JSON.parse(raw) as SessionData;
      return {
        timestamp: data.timestamp,
        messageCount: data.messages.length,
      };
    } catch {
      return null;
    }
  }
}
