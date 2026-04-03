/**
 * 第1层：基础设施层 - PasteStore
 *
 * 核心职责：
 * - 通过内容哈希存储大段粘贴文本
 * - 避免历史记录中重复存储相同内容
 * - 支持基于时间的清理策略
 */
import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';

export class PasteStore {
  private storeDir: string;

  constructor(configDir: string) {
    this.storeDir = path.join(configDir, 'paste-cache');
  }

  hash(content: string): string {
    return createHash('sha256').update(content).digest('hex').slice(0, 16);
  }

  async store(hash: string, content: string): Promise<void> {
    fs.mkdirSync(this.storeDir, { recursive: true });
    const filePath = path.join(this.storeDir, `${hash}.txt`);
    fs.writeFileSync(filePath, content, { encoding: 'utf-8', mode: 0o600 });
  }

  async retrieve(hash: string): Promise<string | null> {
    const filePath = path.join(this.storeDir, `${hash}.txt`);

    if (!fs.existsSync(filePath)) {
      return null;
    }

    try {
      return fs.readFileSync(filePath, 'utf-8');
    } catch {
      return null;
    }
  }

  async cleanup(cutoffDate: Date): Promise<void> {
    if (!fs.existsSync(this.storeDir)) {
      return;
    }

    const files = fs.readdirSync(this.storeDir);
    const cutoffTime = cutoffDate.getTime();

    for (const file of files) {
      if (!file.endsWith('.txt')) continue;

      const filePath = path.join(this.storeDir, file);
      try {
        const stats = fs.statSync(filePath);
        if (stats.mtimeMs < cutoffTime) {
          fs.unlinkSync(filePath);
        }
      } catch {
        // Ignore errors for individual files
      }
    }
  }
}
