/**
 * 第3层：业务逻辑层 - 代码片段管理器
 *
 * 管理可复用的代码片段：
 * - CRUD 操作
 * - 按名称/内容搜索
 * - 标签过滤
 * - JSON 序列化/反序列化
 */

export interface Snippet {
  name: string;
  code: string;
  lang?: string;
  tags: string[];
  createdAt: string;
}

export interface SaveOptions {
  lang?: string;
  tags?: string[];
}

export class SnippetManager {
  private snippets = new Map<string, Snippet>();

  /** 保存片段（覆盖同名） */
  save(name: string, code: string, options: SaveOptions = {}): void {
    this.snippets.set(name, {
      name,
      code,
      lang: options.lang,
      tags: options.tags ?? [],
      createdAt: new Date().toISOString(),
    });
  }

  /** 获取片段 */
  get(name: string): Snippet | undefined {
    return this.snippets.get(name);
  }

  /** 列出所有 */
  list(): Snippet[] {
    return [...this.snippets.values()];
  }

  /** 删除 */
  remove(name: string): boolean {
    return this.snippets.delete(name);
  }

  /** 按名称或内容搜索 */
  search(query: string): Snippet[] {
    const lower = query.toLowerCase();
    return this.list().filter(s =>
      s.name.toLowerCase().includes(lower) ||
      s.code.toLowerCase().includes(lower)
    );
  }

  /** 按标签过滤 */
  filterByTag(tag: string): Snippet[] {
    return this.list().filter(s => s.tags.includes(tag));
  }

  /** 获取所有唯一标签 */
  allTags(): string[] {
    const tags = new Set<string>();
    for (const s of this.snippets.values()) {
      for (const t of s.tags) tags.add(t);
    }
    return [...tags].sort();
  }

  /** 序列化 */
  toJSON(): string {
    return JSON.stringify(this.list(), null, 2);
  }

  /** 反序列化 */
  fromJSON(json: string): void {
    const items: Snippet[] = JSON.parse(json);
    for (const item of items) {
      this.snippets.set(item.name, item);
    }
  }

  /** 格式化列表 */
  formatList(): string {
    const items = this.list();
    if (items.length === 0) return '(无代码片段)';

    return items.map(s => {
      const tags = s.tags.length > 0 ? ` [${s.tags.join(', ')}]` : '';
      const lang = s.lang ? ` (${s.lang})` : '';
      const preview = s.code.length > 50 ? s.code.slice(0, 50) + '...' : s.code;
      return `  ${s.name}${lang}${tags}\n    ${preview}`;
    }).join('\n');
  }
}
