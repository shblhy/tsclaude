/**
 * ShellAliasResolver - Shell 别名解析器
 *
 * 管理和解析 Shell 命令别名，支持：
 * - 注册/删除别名
 * - 链式别名展开
 * - 循环引用检测
 * - Shell alias 格式解析
 */

export interface AliasEntry {
  alias: string;
  expansion: string;
}

export class ShellAliasResolver {
  private aliases: Map<string, string> = new Map();

  register(alias: string, expansion: string): void {
    this.aliases.set(alias, expansion);
  }

  unregister(alias: string): void {
    this.aliases.delete(alias);
  }

  has(alias: string): boolean {
    return this.aliases.has(alias);
  }

  resolve(command: string): string {
    return this.aliases.get(command) ?? command;
  }

  resolveChain(command: string, visited: Set<string> = new Set()): string {
    if (visited.has(command)) {
      throw new Error(`Circular alias reference detected for: ${command}`);
    }

    const expansion = this.aliases.get(command);
    if (!expansion) return command;

    // Get the first word of the expansion to check if it's also an alias
    const firstWord = expansion.split(/\s+/)[0];
    if (this.aliases.has(firstWord) && firstWord !== command) {
      visited.add(command);
      const chainedExpansion = this.resolveChain(firstWord, visited);
      // Replace the first word with the chained result
      const rest = expansion.slice(firstWord.length);
      return chainedExpansion + rest;
    }

    return expansion;
  }

  resolveWithArgs(commandWithArgs: string): string {
    const parts = commandWithArgs.trim().split(/\s+/);
    const cmd = parts[0];
    const args = parts.slice(1);

    const expansion = this.resolve(cmd);
    if (args.length === 0) return expansion;
    return `${expansion} ${args.join(' ')}`;
  }

  list(): AliasEntry[] {
    return Array.from(this.aliases.entries()).map(([alias, expansion]) => ({
      alias,
      expansion,
    }));
  }

  parseAliasFile(content: string): void {
    const lines = content.split('\n');
    for (const line of lines) {
      const match = line.match(/^alias\s+(\w+)=['"](.+)['"]\s*$/);
      if (match) {
        this.register(match[1], match[2]);
      }
    }
  }
}
