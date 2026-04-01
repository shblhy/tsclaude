/**
 * 第2层：UI 层 - 输入历史管理
 *
 * 持久化用户输入历史到 ~/.tsclaude/history.txt
 * 支持 readline 的 history 选项，实现上下箭头浏览历史
 */
import * as fs from 'node:fs';

const DEFAULT_MAX = 500;

export class InputHistory {
  private items: string[] = [];
  private maxItems: number;
  private filePath: string;

  constructor(filePath: string, maxItems = DEFAULT_MAX) {
    this.filePath = filePath;
    this.maxItems = maxItems;
    this.load();
  }

  /** 添加一条历史（忽略空白和连续重复） */
  add(line: string): void {
    const trimmed = line.trim();
    if (!trimmed) return;
    // 去重：不添加与最后一条相同的
    if (this.items.length > 0 && this.items[this.items.length - 1] === trimmed) {
      return;
    }
    this.items.push(trimmed);
    // 超出限制时保留最新的
    if (this.items.length > this.maxItems) {
      this.items = this.items.slice(-this.maxItems);
    }
  }

  /** 返回所有历史条目（从旧到新） */
  entries(): string[] {
    return [...this.items];
  }

  /** 保存到文件 */
  save(): void {
    try {
      const dir = this.filePath.replace(/\/[^/]+$/, '');
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.filePath, this.items.join('\n') + '\n', 'utf-8');
    } catch {
      // 保存失败不影响使用
    }
  }

  /** 从文件加载 */
  private load(): void {
    try {
      if (fs.existsSync(this.filePath)) {
        const content = fs.readFileSync(this.filePath, 'utf-8');
        this.items = content.split('\n').filter(l => l.trim().length > 0);
        if (this.items.length > this.maxItems) {
          this.items = this.items.slice(-this.maxItems);
        }
      }
    } catch {
      // 加载失败从空开始
    }
  }
}
