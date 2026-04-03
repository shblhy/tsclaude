/**
 * 第1层：基础设施层 - PromptHistory
 *
 * 核心职责：
 * - 持久化用户提示词历史到 JSONL 文件
 * - 支持跨会话的历史记录查询
 * - 提供历史去重和时间戳管理
 */
import * as fs from 'node:fs';
import * as path from 'node:path';

export interface HistoryEntry {
  display: string;
  sessionId: string;
  project: string;
  timestamp: number;
}

export interface PromptHistoryOptions {
  maxEntries?: number;
}

const DEFAULT_MAX_ENTRIES = 100;

export class PromptHistory {
  private historyPath: string;
  private pendingEntries: HistoryEntry[] = [];
  private maxEntries: number;

  constructor(configDir: string, options?: PromptHistoryOptions) {
    this.historyPath = path.join(configDir, 'history.jsonl');
    this.maxEntries = options?.maxEntries ?? DEFAULT_MAX_ENTRIES;
  }

  async add(display: string, sessionId: string, project: string): Promise<void> {
    const entry: HistoryEntry = {
      display,
      sessionId,
      project,
      timestamp: Date.now(),
    };

    this.pendingEntries.push(entry);

    if (this.pendingEntries.length > this.maxEntries) {
      this.pendingEntries.shift();
    }
  }

  async flush(): Promise<void> {
    if (this.pendingEntries.length === 0) return;

    const dir = path.dirname(this.historyPath);
    fs.mkdirSync(dir, { recursive: true });

    const lines = this.pendingEntries.map(e => JSON.stringify(e)).join('\n') + '\n';
    fs.appendFileSync(this.historyPath, lines, 'utf-8');
  }

  async getRecent(limit: number): Promise<HistoryEntry[]> {
    const all: HistoryEntry[] = [];

    if (fs.existsSync(this.historyPath)) {
      const content = fs.readFileSync(this.historyPath, 'utf-8');
      const lines = content.trim().split('\n').filter(l => l);

      for (const line of lines) {
        try {
          all.push(JSON.parse(line) as HistoryEntry);
        } catch {
          // Skip malformed lines
        }
      }
    }

    all.push(...this.pendingEntries);
    all.sort((a, b) => b.timestamp - a.timestamp);

    const seen = new Set<string>();
    const deduped: HistoryEntry[] = [];

    for (const entry of all) {
      if (!seen.has(entry.display)) {
        seen.add(entry.display);
        deduped.push(entry);
        if (deduped.length >= limit) break;
      }
    }

    return deduped;
  }
}
