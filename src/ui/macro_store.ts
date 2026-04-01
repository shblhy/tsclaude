/**
 * 命令宏存储 - 持久化到 ~/.tsclaude/macros.json
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

export interface Macro {
  name: string;
  commands: string[];
  createdAt: number;
}

export class MacroStore {
  private items: Macro[] = [];
  private filePath: string;

  constructor(filePath?: string) {
    this.filePath = filePath ?? path.join(os.homedir(), '.tsclaude', 'macros.json');
    this.load();
  }

  private load(): void {
    try {
      this.items = JSON.parse(fs.readFileSync(this.filePath, 'utf-8'));
    } catch { /* ignore */ }
  }

  private persist(): void {
    try {
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(this.filePath, JSON.stringify(this.items, null, 2), 'utf-8');
    } catch { /* ignore */ }
  }

  define(name: string, commands: string[]): boolean {
    const idx = this.items.findIndex(m => m.name === name);
    if (idx >= 0) {
      this.items[idx].commands = commands;
    } else {
      this.items.push({ name, commands, createdAt: Date.now() });
    }
    this.persist();
    return true;
  }

  get(name: string): Macro | undefined {
    return this.items.find(m => m.name === name);
  }

  list(): Macro[] {
    return [...this.items];
  }

  remove(name: string): boolean {
    const idx = this.items.findIndex(m => m.name === name);
    if (idx < 0) return false;
    this.items.splice(idx, 1);
    this.persist();
    return true;
  }

  size(): number {
    return this.items.length;
  }
}
