/**
 * SessionJsonlWriter - JSONL 格式会话写入器
 * 将会话记录以追加方式写入 .jsonl 文件，每条记录占一行
 * 对应 Claude Code 的 ~/.claude/projects/{hash}/{sessionId}.jsonl 存储格式
 */
import * as fs from 'node:fs';
import * as path from 'node:path';

export interface SessionRecord {
  type: string;
  role?: string;
  content?: string;
  timestamp: number;
  [key: string]: unknown;
}

export class SessionJsonlWriter {
  private readonly filePath: string;
  private _lineCount: number = 0;

  constructor(filePath: string) {
    this.filePath = filePath;
  }

  /**
   * 将一条记录追加写入 JSONL 文件（自动创建父目录）
   */
  write(record: SessionRecord): void {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.appendFileSync(this.filePath, JSON.stringify(record) + '\n', 'utf-8');
    this._lineCount++;
  }

  /**
   * 读取 JSONL 文件中的所有有效记录
   */
  readAll(): SessionRecord[] {
    if (!fs.existsSync(this.filePath)) return [];
    const content = fs.readFileSync(this.filePath, 'utf-8');
    const records: SessionRecord[] = [];
    for (const line of content.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      try {
        records.push(JSON.parse(trimmed) as SessionRecord);
      } catch {
        // 跳过无效行
      }
    }
    return records;
  }

  /**
   * 当前写入器已写入的行数
   */
  get lineCount(): number {
    return this._lineCount;
  }
}
