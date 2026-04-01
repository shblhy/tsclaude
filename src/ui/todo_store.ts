/**
 * 待办存储 - 持久化到 ~/.tsclaude/todos.json
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

export interface TodoItem {
  text: string;
  done: boolean;
  createdAt: number;
}

export class TodoStore {
  private items: TodoItem[] = [];
  private filePath: string;

  constructor(filePath?: string) {
    this.filePath = filePath ?? path.join(os.homedir(), '.tsclaude', 'todos.json');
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

  add(text: string): void {
    this.items.push({ text, done: false, createdAt: Date.now() });
    this.persist();
  }

  list(): TodoItem[] {
    return [...this.items];
  }

  markDone(index: number): boolean {
    if (index < 0 || index >= this.items.length) return false;
    this.items[index].done = true;
    this.persist();
    return true;
  }

  remove(index: number): boolean {
    if (index < 0 || index >= this.items.length) return false;
    this.items.splice(index, 1);
    this.persist();
    return true;
  }

  size(): number {
    return this.items.length;
  }

  pending(): number {
    return this.items.filter(i => !i.done).length;
  }
}
