/**
 * 模板存储 - 持久化到 ~/.tsclaude/templates.json
 *
 * 支持 $1 $2 等占位符参数替换
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

export class TemplateStore {
  private templates = new Map<string, string>();
  private filePath: string;

  constructor(filePath?: string) {
    this.filePath = filePath ?? path.join(os.homedir(), '.tsclaude', 'templates.json');
    this.load();
  }

  private load(): void {
    try {
      const data = JSON.parse(fs.readFileSync(this.filePath, 'utf-8'));
      if (typeof data === 'object' && data !== null) {
        for (const [k, v] of Object.entries(data)) {
          if (typeof v === 'string') this.templates.set(k, v);
        }
      }
    } catch { /* ignore */ }
  }

  private persist(): void {
    try {
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      const obj: Record<string, string> = {};
      for (const [k, v] of this.templates) obj[k] = v;
      fs.writeFileSync(this.filePath, JSON.stringify(obj, null, 2), 'utf-8');
    } catch { /* ignore */ }
  }

  save(name: string, text: string): void {
    this.templates.set(name, text);
    this.persist();
  }

  get(name: string): string | undefined {
    return this.templates.get(name);
  }

  remove(name: string): boolean {
    const ok = this.templates.delete(name);
    if (ok) this.persist();
    return ok;
  }

  list(): Array<[string, string]> {
    return [...this.templates.entries()];
  }

  size(): number {
    return this.templates.size;
  }

  /** 应用模板：$1 $2 ... 替换为参数 */
  apply(name: string, args: string[]): string | undefined {
    const tmpl = this.templates.get(name);
    if (!tmpl) return undefined;
    let result = tmpl;
    for (let i = 0; i < args.length; i++) {
      result = result.replaceAll(`$${i + 1}`, args[i]);
    }
    return result;
  }
}
