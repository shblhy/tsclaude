/**
 * 第1层：基础设施层 - 编辑辅助工具
 *
 * 对应 Claude Code 的 FileEditTool/utils.ts + fileRead.ts
 *
 * 核心职责：
 * - 弯引号 → 直引号规范化
 * - 行尾空白去除（保留行尾符号）
 * - 引号容错字符串查找
 * - 文件编辑（单次/全部替换，删除时智能处理换行）
 * - 行尾格式检测（CRLF/LF）
 */

// 弯引号常量
export const LEFT_SINGLE_CURLY_QUOTE = '\u2018';
export const RIGHT_SINGLE_CURLY_QUOTE = '\u2019';
export const LEFT_DOUBLE_CURLY_QUOTE = '\u201C';
export const RIGHT_DOUBLE_CURLY_QUOTE = '\u201D';

/**
 * 将弯引号规范化为直引号
 * @example normalizeQuotes('\u201Chello\u201D') → '"hello"'
 */
export function normalizeQuotes(str: string): string {
  return str
    .replaceAll(LEFT_SINGLE_CURLY_QUOTE, "'")
    .replaceAll(RIGHT_SINGLE_CURLY_QUOTE, "'")
    .replaceAll(LEFT_DOUBLE_CURLY_QUOTE, '"')
    .replaceAll(RIGHT_DOUBLE_CURLY_QUOTE, '"');
}

/**
 * 去除每行末尾空白，保留行尾符号（LF/CRLF/CR）
 */
export function stripTrailingWhitespace(str: string): string {
  // 用正则分割，保留行尾符号
  const lines = str.split(/(\r\n|\n|\r)/);

  let result = '';
  for (let i = 0; i < lines.length; i++) {
    const part = lines[i];
    if (part !== undefined) {
      if (i % 2 === 0) {
        // 偶数索引是行内容
        result += part.replace(/\s+$/, '');
      } else {
        // 奇数索引是行尾符号
        result += part;
      }
    }
  }

  return result;
}

/**
 * 在文件内容中查找匹配字符串，支持引号容错
 * 先尝试精确匹配，失败后用规范化引号重试
 * @returns 文件中的实际子串，未找到返回 null
 */
export function findActualString(
  fileContent: string,
  searchString: string,
): string | null {
  // 先尝试精确匹配
  if (fileContent.includes(searchString)) {
    return searchString;
  }

  // 引号规范化后重试
  const normalizedSearch = normalizeQuotes(searchString);
  const normalizedFile = normalizeQuotes(fileContent);

  const searchIndex = normalizedFile.indexOf(normalizedSearch);
  if (searchIndex !== -1) {
    return fileContent.substring(searchIndex, searchIndex + searchString.length);
  }

  return null;
}

/**
 * 应用编辑到文件内容
 * 删除操作（newString 为空）时智能处理紧随 oldString 的换行符
 *
 * 使用箭头函数作为替换参数，避免 $& 等特殊替换模式的干扰
 */
export function applyEditToFile(
  originalContent: string,
  oldString: string,
  newString: string,
  replaceAll: boolean = false,
): string {
  const f = replaceAll
    ? (content: string, search: string, replace: string) =>
        content.replaceAll(search, () => replace)
    : (content: string, search: string, replace: string) =>
        content.replace(search, () => replace);

  if (newString !== '') {
    return f(originalContent, oldString, newString);
  }

  // 删除操作：如果 oldString 后紧跟换行，一起删除
  const stripTrailingNewline =
    !oldString.endsWith('\n') && originalContent.includes(oldString + '\n');

  return stripTrailingNewline
    ? f(originalContent, oldString + '\n', newString)
    : f(originalContent, oldString, newString);
}

// ── 行尾格式检测 ──

export type LineEndingType = 'CRLF' | 'LF';

/**
 * 检测字符串中的主要行尾格式
 * 统计 CRLF 和 LF 数量，返回多数方
 */
export function detectLineEndingsForString(content: string): LineEndingType {
  let crlfCount = 0;
  let lfCount = 0;

  for (let i = 0; i < content.length; i++) {
    if (content[i] === '\n') {
      if (i > 0 && content[i - 1] === '\r') {
        crlfCount++;
      } else {
        lfCount++;
      }
    }
  }

  return crlfCount > lfCount ? 'CRLF' : 'LF';
}
