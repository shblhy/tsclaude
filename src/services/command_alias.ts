/**
 * 第3层：业务逻辑层 - 命令别名系统
 *
 * 允许用户定义短命令别名（如 /r → /read, /e → /edit）。
 * 支持：
 * - add/remove/resolve/has/list 基本操作
 * - expandInput 展开用户输入中的别名
 * - 默认别名预设
 * - toJSON/fromJSON 序列化
 */

/** 默认别名映射 */
export const DEFAULT_ALIASES: Record<string, string> = {
  c:    '/compact',
  q:    '/quit',
  cls:  '/clear',
  h:    '/help',
  ctx:  '/context',
  hist: '/history',
};

export class CommandAliasRegistry {
  private aliases = new Map<string, string>();

  /** 设置别名 */
  set(alias: string, command: string): void {
    this.aliases.set(alias.toLowerCase(), command);
  }

  /** 移除别名 */
  remove(alias: string): boolean {
    return this.aliases.delete(alias.toLowerCase());
  }

  /** 解析别名 → 完整命令 */
  resolve(alias: string): string | undefined {
    return this.aliases.get(alias.toLowerCase());
  }

  /** 检查别名是否存在 */
  has(alias: string): boolean {
    return this.aliases.has(alias.toLowerCase());
  }

  /** 列出所有别名（按别名名排序） */
  list(): Array<{ alias: string; command: string }> {
    return [...this.aliases.entries()]
      .map(([alias, command]) => ({ alias, command }))
      .sort((a, b) => a.alias.localeCompare(b.alias));
  }

  /**
   * 展开用户输入中的别名
   *
   * 如果输入以 / 开头，尝试将 /alias 展开为 /command，保留参数部分。
   * 非 / 开头或无匹配则原样返回。
   */
  expandInput(input: string): string {
    if (!input.startsWith('/') || input.length <= 1) return input;

    const spaceIdx = input.indexOf(' ', 1);
    const aliasStr = spaceIdx === -1 ? input.slice(1) : input.slice(1, spaceIdx);
    const rest = spaceIdx === -1 ? '' : input.slice(spaceIdx);

    const command = this.resolve(aliasStr);
    if (!command) return input;

    return command + rest;
  }

  /** 序列化 */
  toJSON(): Record<string, string> {
    const obj: Record<string, string> = {};
    for (const [alias, command] of this.aliases) {
      obj[alias] = command;
    }
    return obj;
  }

  /** 反序列化 */
  static fromJSON(data: unknown): CommandAliasRegistry {
    const registry = new CommandAliasRegistry();
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      for (const [alias, command] of Object.entries(data)) {
        if (typeof command === 'string') {
          registry.set(alias, command);
        }
      }
    }
    return registry;
  }

  /** 带默认别名创建 */
  static withDefaults(): CommandAliasRegistry {
    const registry = new CommandAliasRegistry();
    for (const [alias, command] of Object.entries(DEFAULT_ALIASES)) {
      registry.set(alias, command);
    }
    return registry;
  }

  /** 格式化列表（用于显示） */
  formatList(): string {
    const items = this.list();
    if (items.length === 0) {
      return '暂无命令别名';
    }
    const lines: string[] = ['命令别名:'];
    for (const item of items) {
      lines.push(`  /${item.alias}  →  ${item.command}`);
    }
    return lines.join('\n');
  }
}
