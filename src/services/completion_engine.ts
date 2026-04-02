/**
 * 第3层：业务逻辑层 - 补全引擎
 *
 * 为 REPL 提供 Tab 补全候选项：
 * - 斜杠命令（/help, /compact, ...）
 * - 工具名（@Read, @Bash, ...）
 * - 可扩展的自定义补全源
 *
 * 设计要点：
 * - 大小写不敏感匹配
 * - 结果按字母序排列
 * - 可插拔补全源
 */

/** 补全项 */
export interface CompletionItem {
  text: string;
  description: string;
  kind: 'command' | 'tool' | 'model' | 'file' | 'custom';
}

/** 补全源函数 */
type CompletionSource = (prefix: string) => CompletionItem[];

export class CompletionEngine {
  private commands: Array<{ name: string; description: string }> = [];
  private tools: string[] = [];
  private sources = new Map<string, CompletionSource>();

  /** 添加斜杠命令 */
  addCommands(commands: Array<{ name: string; description: string }>): void {
    this.commands.push(...commands);
  }

  /** 添加工具名 */
  addTools(tools: string[]): void {
    this.tools.push(...tools);
  }

  /** 添加自定义补全源 */
  addSource(name: string, source: CompletionSource): void {
    this.sources.set(name, source);
  }

  /** 清空所有补全数据 */
  clear(): void {
    this.commands = [];
    this.tools = [];
    this.sources.clear();
  }

  /**
   * 获取补全候选项
   * @param input 用户当前输入
   * @param sourceName 指定使用的补全源（可选）
   */
  complete(input: string, sourceName?: string): CompletionItem[] {
    if (!input) return [];

    // 指定自定义源
    if (sourceName) {
      const source = this.sources.get(sourceName);
      return source ? source(input) : [];
    }

    // 斜杠命令补全
    if (input.startsWith('/')) {
      return this.completeCommands(input);
    }

    // @工具名补全
    if (input.startsWith('@')) {
      return this.completeTools(input.slice(1));
    }

    return [];
  }

  private completeCommands(input: string): CompletionItem[] {
    const lower = input.toLowerCase();
    return this.commands
      .filter(c => c.name.toLowerCase().startsWith(lower))
      .map(c => ({
        text: c.name,
        description: c.description,
        kind: 'command' as const,
      }))
      .sort((a, b) => a.text.localeCompare(b.text));
  }

  private completeTools(prefix: string): CompletionItem[] {
    const lower = prefix.toLowerCase();
    return this.tools
      .filter(t => t.toLowerCase().startsWith(lower))
      .map(t => ({
        text: `@${t}`,
        description: `工具: ${t}`,
        kind: 'tool' as const,
      }))
      .sort((a, b) => a.text.localeCompare(b.text));
  }
}
