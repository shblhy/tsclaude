/**
 * CommandAliasResolver - 命令别名解析器
 *
 * 对应 Claude Code 中 shell alias / shortcut 映射功能。
 * 管理短命令别名到完整命令的映射，支持注册/注销/展开带参数的别名。
 */
export class CommandAliasResolver {
  private readonly aliases = new Map<string, string>();

  /** 注册别名 */
  register(alias: string, command: string): void {
    this.aliases.set(alias, command);
  }

  /** 注销别名 */
  unregister(alias: string): void {
    this.aliases.delete(alias);
  }

  /** 解析别名到完整命令，未知别名返回 undefined */
  resolve(alias: string): string | undefined {
    return this.aliases.get(alias);
  }

  /** 是否存在该别名 */
  hasAlias(alias: string): boolean {
    return this.aliases.has(alias);
  }

  /**
   * 展开命令行：若第一个 token 是别名，替换为完整命令并附加其余参数
   * 否则原样返回
   */
  expand(commandLine: string): string {
    const parts = commandLine.trim().split(/\s+/);
    const first = parts[0] ?? '';
    const expanded = this.aliases.get(first);
    if (expanded === undefined) return commandLine;
    const rest = parts.slice(1).join(' ');
    return rest ? `${expanded} ${rest}` : expanded;
  }

  /** 列出所有已注册的别名名称 */
  listAliases(): string[] {
    return Array.from(this.aliases.keys());
  }
}
