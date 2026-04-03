/**
 * ShellEnvironmentBuilder - Shell 环境构建器
 *
 * 对应 Claude Code 的 shell_task.ts：
 * - 为 Bash 工具执行构建安全的环境变量集合
 * - 过滤敏感变量（API keys、tokens 等）
 * - 注入 CLAUDE_CODE=1 标识
 * - 支持自定义覆盖变量
 */

export interface ShellEnvironmentBuilderOptions {
  /** 基础环境变量（默认使用 process.env） */
  baseEnv?: Record<string, string | undefined>;
  /** 是否继承 PATH（默认 true） */
  inheritPath?: boolean;
  /** 额外覆盖变量（在过滤后应用） */
  overrides?: Record<string, string>;
}

/** 敏感变量精确匹配名单 */
const SENSITIVE_EXACT = new Set([
  'ANTHROPIC_API_KEY',
  'OPENAI_API_KEY',
  'AWS_ACCESS_KEY_ID',
  'AWS_SECRET_ACCESS_KEY',
  'AWS_SESSION_TOKEN',
  'GOOGLE_APPLICATION_CREDENTIALS',
  'GCP_SERVICE_ACCOUNT_KEY',
  'AZURE_CLIENT_SECRET',
]);

/** 敏感变量后缀模式 */
const SENSITIVE_SUFFIXES = ['_TOKEN', '_SECRET', '_PASSWORD', '_API_KEY', '_PRIVATE_KEY'];

function isSensitive(key: string): boolean {
  if (SENSITIVE_EXACT.has(key)) return true;
  return SENSITIVE_SUFFIXES.some(suffix => key.toUpperCase().endsWith(suffix));
}

export class ShellEnvironmentBuilder {
  private readonly baseEnv: Record<string, string | undefined>;
  private readonly inheritPath: boolean;
  private readonly overrides: Record<string, string>;
  private _filteredKeys: string[] = [];

  constructor(opts: ShellEnvironmentBuilderOptions = {}) {
    this.baseEnv = opts.baseEnv ?? process.env;
    this.inheritPath = opts.inheritPath ?? true;
    this.overrides = opts.overrides ?? {};
  }

  /** 构建安全的环境变量对象 */
  build(): Record<string, string> {
    const env: Record<string, string> = {};
    const filtered: string[] = [];

    for (const [key, value] of Object.entries(this.baseEnv)) {
      if (value === undefined) continue;
      if (!this.inheritPath && key === 'PATH') continue;
      if (isSensitive(key)) {
        filtered.push(key);
        continue;
      }
      env[key] = value;
    }

    this._filteredKeys = filtered;

    // 注入 Claude Code 标识
    env['CLAUDE_CODE'] = '1';

    // 应用覆盖（允许显式注入特定 key，如子 agent 的 API key 传递）
    for (const [key, value] of Object.entries(this.overrides)) {
      env[key] = value;
    }

    return env;
  }

  /** 返回本次构建中被过滤的敏感变量名列表 */
  getSensitiveKeys(): string[] {
    // 触发一次 build 来填充 _filteredKeys（如果尚未调用 build）
    if (this._filteredKeys.length === 0) {
      for (const key of Object.keys(this.baseEnv)) {
        if (isSensitive(key)) this._filteredKeys.push(key);
      }
    }
    return [...this._filteredKeys];
  }
}
