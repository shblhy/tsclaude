/**
 * 别名存储 - 持久化到 ~/.tsclaude/aliases.json
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

export class AliasStore {
  private aliases = new Map<string, string>();
  private filePath: string;

  constructor(filePath?: string) {
    this.filePath = filePath ?? path.join(os.homedir(), '.tsclaude', 'aliases.json');
    this.load();
  }

  private load(): void {
    try {
      const data = JSON.parse(fs.readFileSync(this.filePath, 'utf-8'));
      if (typeof data === 'object' && data !== null) {
        for (const [k, v] of Object.entries(data)) {
          if (typeof v === 'string') {
            this.aliases.set(k, v);
          }
        }
      }
    } catch {
      // 文件不存在或格式错误，使用空别名
    }
  }

  save(): void {
    try {
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const obj: Record<string, string> = {};
      for (const [k, v] of this.aliases) {
        obj[k] = v;
      }
      fs.writeFileSync(this.filePath, JSON.stringify(obj, null, 2), 'utf-8');
    } catch {
      // 静默失败
    }
  }

  add(name: string, command: string): void {
    this.aliases.set(name, command);
    this.save();
  }

  remove(name: string): boolean {
    const had = this.aliases.delete(name);
    if (had) this.save();
    return had;
  }

  get(name: string): string | undefined {
    return this.aliases.get(name);
  }

  list(): Array<[string, string]> {
    return [...this.aliases.entries()];
  }

  size(): number {
    return this.aliases.size;
  }
}
