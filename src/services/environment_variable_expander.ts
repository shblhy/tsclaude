/**
 * EnvironmentVariableExpander - 环境变量展开器
 *
 * 将字符串中的 $VAR 和 ${VAR} 占位符替换为实际环境变量值。
 * 对应 Claude Code 中配置文件、系统提示词和命令模板中的变量替换逻辑。
 */

export interface ExpanderOptions {
  keepUnknown?: boolean; // if true, leave $UNKNOWN as-is; default: replace with ''
}

export class EnvironmentVariableExpander {
  private readonly env: Record<string, string>;
  private readonly keepUnknown: boolean;
  private _usedVariables: Set<string> = new Set();

  constructor(env: Record<string, string>, options: ExpanderOptions = {}) {
    this.env = env;
    this.keepUnknown = options.keepUnknown ?? false;
  }

  /** 展开单个字符串中的环境变量 */
  expand(text: string): string {
    // First handle escaped \$VAR — replace with placeholder
    const ESCAPE_PLACEHOLDER = '\x00ESC\x00';
    let result = text.replace(/\\\$/g, ESCAPE_PLACEHOLDER);

    // Replace ${VAR} and $VAR patterns
    result = result.replace(/\$\{([A-Za-z_][A-Za-z0-9_]*)\}|\$([A-Za-z_][A-Za-z0-9_]*)/g, (_match, braced, unbraced) => {
      const name = braced ?? unbraced;
      if (Object.prototype.hasOwnProperty.call(this.env, name)) {
        this._usedVariables.add(name);
        return this.env[name];
      }
      return this.keepUnknown ? _match : '';
    });

    // Restore escaped dollar signs
    return result.replace(new RegExp(ESCAPE_PLACEHOLDER, 'g'), '$');
  }

  /** 批量展开字符串数组 */
  expandAll(texts: string[]): string[] {
    return texts.map(t => this.expand(t));
  }

  /** 展开对象中所有字符串类型的值 */
  expandObject(obj: Record<string, string>): Record<string, string> {
    const result: Record<string, string> = {};
    for (const [k, v] of Object.entries(obj)) {
      result[k] = this.expand(v);
    }
    return result;
  }

  /** 返回历次展开中实际被替换的变量名列表 */
  usedVariables(): string[] {
    return Array.from(this._usedVariables);
  }
}
