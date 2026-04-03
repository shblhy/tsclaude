/**
 * EnvVariableExpander - 环境变量展开器
 *
 * 对应 Claude Code 中对命令行/配置字符串进行环境变量替换的功能。
 * 支持 $VAR 和 ${VAR} 语法，对未知变量保持原样（不展开）。
 */
export class EnvVariableExpander {
  private readonly env: Map<string, string>;

  constructor(env: Record<string, string>) {
    this.env = new Map(Object.entries(env));
  }

  /**
   * 展开字符串中的环境变量引用。
   * - $VAR 和 ${VAR} 均支持
   * - 未知变量原样保留
   * - \\$ 开头（转义）不展开
   */
  expand(input: string): string {
    if (!input) return input;

    // 先处理 ${VAR}，再处理 $VAR
    let result = input;

    // 替换 ${VAR}
    result = result.replace(/\$\{([A-Za-z_][A-Za-z0-9_]*)\}/g, (match, name) => {
      return this.env.has(name) ? (this.env.get(name) as string) : match;
    });

    // 替换 $VAR（不在 \$ 之后，确保不替换转义情况）
    result = result.replace(/(?<!\\)\$([A-Za-z_][A-Za-z0-9_]*)/g, (match, name) => {
      return this.env.has(name) ? (this.env.get(name) as string) : match;
    });

    return result;
  }

  /** 批量展开字符串数组 */
  expandAll(inputs: string[]): string[] {
    return inputs.map((s) => this.expand(s));
  }

  /** 设置/覆盖环境变量 */
  setVar(name: string, value: string): void {
    this.env.set(name, value);
  }

  /** 获取环境变量值，未知返回 undefined */
  getVar(name: string): string | undefined {
    return this.env.get(name);
  }
}
