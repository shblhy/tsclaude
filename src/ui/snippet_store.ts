/**
 * 代码片段存储 - 持久化到 ~/.tsclaude/snippets.json
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

export interface Snippet {
  name: string;
  content: string;
  language: string;
  createdAt: number;
}

export class SnippetStore {
  private items: Snippet[] = [];
  private filePath: string;

  constructor(filePath?: string) {
    this.filePath = filePath ?? path.join(os.homedir(), '.tsclaude', 'snippets.json');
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

  save(name: string, content: string, language: string = ''): boolean {
    const idx = this.items.findIndex(s => s.name === name);
    if (idx >= 0) {
      this.items[idx].content = content;
      this.items[idx].language = language;
    } else {
      this.items.push({ name, content, language, createdAt: Date.now() });
    }
    this.persist();
    return true;
  }

  get(name: string): Snippet | undefined {
    return this.items.find(s => s.name === name);
  }

  list(): Snippet[] {
    return [...this.items];
  }

  remove(name: string): boolean {
    const idx = this.items.findIndex(s => s.name === name);
    if (idx < 0) return false;
    this.items.splice(idx, 1);
    this.persist();
    return true;
  }

  size(): number {
    return this.items.length;
  }
}
