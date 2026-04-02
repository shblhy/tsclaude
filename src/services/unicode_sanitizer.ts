/**
 * 第3层：服务层 - Unicode 安全清理
 *
 * 对应 Claude Code 的 sanitization.ts
 *
 * 核心职责：
 * - 防御 Unicode 隐藏字符攻击（ASCII Smuggling / Hidden Prompt Injection）
 * - NFKC 规范化处理组合字符序列
 * - 移除危险 Unicode 字符类（格式控制符、私有使用区、非字符）
 * - 递归清理复杂嵌套数据结构
 *
 * 参考：https://embracethered.com/blog/posts/2024/hiding-and-finding-text-with-unicode-tags/
 */

const MAX_ITERATIONS = 10;

/**
 * 清理字符串中的危险 Unicode 字符
 *
 * 迭代执行直到输出稳定：
 * 1. NFKC 规范化
 * 2. 移除格式控制符（Cf）、私有使用区（Co）、未分配码点（Cn）
 * 3. 移除特定已知危险范围作为后备
 */
export function partiallySanitizeUnicode(prompt: string): string {
  let current = prompt;
  let previous = '';
  let iterations = 0;

  while (current !== previous && iterations < MAX_ITERATIONS) {
    previous = current;

    // NFKC 规范化
    current = current.normalize('NFKC');

    // 移除危险 Unicode 属性类
    current = current.replace(/[\p{Cf}\p{Co}\p{Cn}]/gu, '');

    // 后备：显式移除已知危险范围（某些环境不支持 Unicode 属性类）
    current = current
      .replace(/[\u200B-\u200F]/g, '')   // 零宽空格、LTR/RTL 标记
      .replace(/[\u202A-\u202E]/g, '')   // 方向格式化字符
      .replace(/[\u2066-\u2069]/g, '')   // 方向隔离字符
      .replace(/[\uFEFF]/g, '')          // BOM
      .replace(/[\uE000-\uF8FF]/g, ''); // BMP 私有使用区

    iterations++;
  }

  if (iterations >= MAX_ITERATIONS) {
    throw new Error(
      `Unicode sanitization reached maximum iterations (${MAX_ITERATIONS}) for input: ${prompt.slice(0, 100)}`,
    );
  }

  return current;
}

/**
 * 递归清理任意数据结构中的 Unicode 危险字符
 * 支持字符串、数组、对象的深度递归
 * 原始值（数字、布尔、null、undefined）原样返回
 */
export function recursivelySanitizeUnicode(value: string): string;
export function recursivelySanitizeUnicode<T>(value: T[]): T[];
export function recursivelySanitizeUnicode<T extends object>(value: T): T;
export function recursivelySanitizeUnicode<T>(value: T): T;
export function recursivelySanitizeUnicode(value: unknown): unknown {
  if (typeof value === 'string') {
    return partiallySanitizeUnicode(value);
  }

  if (Array.isArray(value)) {
    return value.map(recursivelySanitizeUnicode);
  }

  if (value !== null && typeof value === 'object') {
    const sanitized: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value)) {
      sanitized[recursivelySanitizeUnicode(key)] =
        recursivelySanitizeUnicode(val);
    }
    return sanitized;
  }

  return value;
}
