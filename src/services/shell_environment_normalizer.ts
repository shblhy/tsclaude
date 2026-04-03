/**
 * ShellEnvironmentNormalizer
 *
 * 对应 Claude Code 的 shell_environment_builder.ts
 * 标准化 Bash 工具的 shell 环境：
 * - 过滤危险变量（LD_PRELOAD / BASH_ENV / DYLD_INSERT_LIBRARIES 等）
 * - 注入必要变量（TERM / NONINTERACTIVE）
 */

const BLOCKED_KEYS: ReadonlySet<string> = new Set([
  'BASH_ENV',
  'ENV',
  'LD_PRELOAD',
  'LD_LIBRARY_PATH',
  'LD_AUDIT',
  'DYLD_INSERT_LIBRARIES',
  'DYLD_LIBRARY_PATH',
  'DYLD_FALLBACK_LIBRARY_PATH',
]);

type EnvRecord = Record<string, string>;

export class ShellEnvironmentNormalizer {
  /** 标准化环境变量对象 */
  normalize(input: EnvRecord): EnvRecord {
    const result: EnvRecord = {};

    for (const [key, value] of Object.entries(input)) {
      if (!BLOCKED_KEYS.has(key)) {
        result[key] = value;
      }
    }

    // 注入必要变量
    if (!result['TERM']) {
      result['TERM'] = 'xterm-256color';
    }
    result['NONINTERACTIVE'] = '1';

    return result;
  }

  /** 标准化后再叠加 overrides（同样过滤危险键） */
  withOverrides(input: EnvRecord, overrides: EnvRecord): EnvRecord {
    const base = this.normalize(input);
    for (const [key, value] of Object.entries(overrides)) {
      if (!BLOCKED_KEYS.has(key)) {
        base[key] = value;
      }
    }
    return base;
  }

  get blockedKeys(): string[] {
    return [...BLOCKED_KEYS];
  }

  isBlocked(key: string): boolean {
    return BLOCKED_KEYS.has(key);
  }
}
