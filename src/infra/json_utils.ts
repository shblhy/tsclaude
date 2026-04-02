/**
 * 第1层：基础设施层 - 安全 JSON/JSONL 解析器
 *
 * 对应 Claude Code 的 json.ts + jsonRead.ts
 *
 * 核心职责：
 * - BOM 剥离（处理 PowerShell 等工具写入的 UTF-8 BOM）
 * - 安全 JSON 解析（无效输入返回 null 而非抛异常）
 * - JSONL 解析（逐行解析，跳过空行和畸形行）
 * - 安全序列化（处理循环引用）
 */

const UTF8_BOM = '\uFEFF';

/**
 * 剥离 UTF-8 BOM（U+FEFF）
 * PowerShell 5.x 默认写入 UTF-8 with BOM，不剥离会导致 JSON.parse 失败
 */
export function stripBOM(content: string): string {
  return content.startsWith(UTF8_BOM) ? content.slice(1) : content;
}

/**
 * 安全解析 JSON，失败返回 null
 * 自动处理 BOM
 */
export function safeParseJSON(json: string | null | undefined): unknown {
  if (!json) return null;
  try {
    return JSON.parse(stripBOM(json));
  } catch {
    return null;
  }
}

/**
 * 解析 JSONL（JSON Lines）格式字符串
 * - 每行一个 JSON 值
 * - 跳过空行和畸形行
 * - 自动处理 BOM
 */
export function parseJSONL<T>(data: string): T[] {
  const stripped = stripBOM(data);
  const len = stripped.length;
  let start = 0;
  const results: T[] = [];

  while (start < len) {
    let end = stripped.indexOf('\n', start);
    if (end === -1) end = len;

    const line = stripped.substring(start, end).trim();
    start = end + 1;

    if (!line) continue;
    try {
      results.push(JSON.parse(line) as T);
    } catch {
      // 跳过畸形行
    }
  }

  return results;
}

/**
 * 安全序列化为 JSON
 * 处理循环引用（返回 null 而非抛异常）
 */
export function safeStringify(
  value: unknown,
  indent?: number,
): string | null {
  try {
    return JSON.stringify(value, getCircularReplacer(), indent);
  } catch {
    return null;
  }
}

/**
 * 创建处理循环引用的 replacer
 */
function getCircularReplacer(): (key: string, value: unknown) => unknown {
  const seen = new WeakSet();
  return (_key: string, value: unknown) => {
    if (typeof value === 'object' && value !== null) {
      if (seen.has(value)) return '[Circular]';
      seen.add(value);
    }
    return value;
  };
}
