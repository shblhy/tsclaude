/**
 * 第1层：基础设施层 - JSON/JSONL 解析工具
 *
 * 对应 Claude Code 的 json.ts + jsonRead.ts（自包含部分）
 *
 * 核心职责：
 * - safeParseJSON: 安全解析 JSON（返回 null 而非抛出）
 * - parseJSONL: 解析 JSONL 格式（逐行 JSON，跳过畸形行）
 * - stripBOM: 剥离 UTF-8 BOM
 * - 支持字符串和 Buffer 输入
 */

const UTF8_BOM = '\uFEFF';

function stripBOM(content: string): string {
  return content.startsWith(UTF8_BOM) ? content.slice(1) : content;
}

/**
 * 安全解析 JSON，失败返回 null
 * 自动剥离 BOM
 */
export function safeParseJSON(
  json: string | null | undefined,
): unknown {
  if (!json) return null;
  try {
    return JSON.parse(stripBOM(json));
  } catch {
    return null;
  }
}

/**
 * 解析 JSONL 字符串（逐行 JSON，跳过畸形行）
 */
function parseJSONLString<T>(data: string): T[] {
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
 * 解析 JSONL Buffer（逐行 JSON，跳过畸形行）
 */
function parseJSONLBuffer<T>(buf: Buffer): T[] {
  const bufLen = buf.length;
  let start = 0;

  // 剥离 UTF-8 BOM (EF BB BF)
  if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
    start = 3;
  }

  const results: T[] = [];
  while (start < bufLen) {
    let end = buf.indexOf(0x0a, start);
    if (end === -1) end = bufLen;

    const line = buf.toString('utf8', start, end).trim();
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
 * 解析 JSONL 数据（字符串或 Buffer）
 * 跳过畸形行，自动剥离 BOM
 */
export function parseJSONL<T>(data: string | Buffer): T[] {
  if (typeof data === 'string') {
    return parseJSONLString<T>(data);
  }
  return parseJSONLBuffer<T>(data);
}
