/**
 * 第1层：基础设施层 - Git Config 解析器
 *
 * 对应 Claude Code 的 src/utils/git/gitConfigParser.ts
 *
 * 核心职责：
 * - 解析 .git/config 文件内容
 * - 支持 section/subsection 查询
 * - 遵循 git config 规范：
 *   - section 名：大小写不敏感
 *   - subsection 名（引号内）：大小写敏感，支持 \\ 和 \" 转义
 *   - key 名：大小写不敏感
 *   - 值：支持引号、行内注释（# 或 ;）、转义序列
 */

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * 从 .git/config 文件解析单个值
 */
export async function parseGitConfigValue(
  gitDir: string,
  section: string,
  subsection: string | null,
  key: string,
): Promise<string | null> {
  try {
    const config = await readFile(join(gitDir, 'config'), 'utf-8');
    return parseConfigString(config, section, subsection, key);
  } catch {
    return null;
  }
}

/**
 * 从内存中的配置字符串解析值
 *
 * @param config - 完整的 git config 内容
 * @param section - section 名（大小写不敏感）
 * @param subsection - subsection 名（大小写敏感），null 表示无 subsection
 * @param key - key 名（大小写不敏感）
 * @returns 找到的值，或 null
 */
export function parseConfigString(
  config: string,
  section: string,
  subsection: string | null,
  key: string,
): string | null {
  const lines = config.split('\n');
  const sectionLower = section.toLowerCase();
  const keyLower = key.toLowerCase();

  let inSection = false;
  for (const line of lines) {
    const trimmed = line.trim();

    // 跳过空行和注释行
    if (trimmed.length === 0 || trimmed[0] === '#' || trimmed[0] === ';') {
      continue;
    }

    // Section 头
    if (trimmed[0] === '[') {
      inSection = matchesSectionHeader(trimmed, sectionLower, subsection);
      continue;
    }

    if (!inSection) {
      continue;
    }

    // Key-value 行
    const parsed = parseKeyValue(trimmed);
    if (parsed && parsed.key.toLowerCase() === keyLower) {
      return parsed.value;
    }
  }

  return null;
}

// ── 内部函数 ─────────────────────────────────────────────────

function parseKeyValue(line: string): { key: string; value: string } | null {
  let i = 0;
  while (i < line.length && isKeyChar(line[i]!)) {
    i++;
  }
  if (i === 0) {
    return null;
  }
  const key = line.slice(0, i);

  // 跳过空白
  while (i < line.length && (line[i] === ' ' || line[i] === '\t')) {
    i++;
  }

  // 必须有 '='
  if (i >= line.length || line[i] !== '=') {
    return null;
  }
  i++;

  // 跳过 = 后的空白
  while (i < line.length && (line[i] === ' ' || line[i] === '\t')) {
    i++;
  }

  const value = parseValue(line, i);
  return { key, value };
}

function parseValue(line: string, start: number): string {
  let result = '';
  let inQuote = false;
  let i = start;

  while (i < line.length) {
    const ch = line[i]!;

    // 引号外的行内注释结束值
    if (!inQuote && (ch === '#' || ch === ';')) {
      break;
    }

    if (ch === '"') {
      inQuote = !inQuote;
      i++;
      continue;
    }

    if (ch === '\\' && i + 1 < line.length) {
      const next = line[i + 1]!;
      if (inQuote) {
        switch (next) {
          case 'n': result += '\n'; break;
          case 't': result += '\t'; break;
          case 'b': result += '\b'; break;
          case '"': result += '"'; break;
          case '\\': result += '\\'; break;
          default: result += next; break;
        }
        i += 2;
        continue;
      }
      if (next === '\\') {
        result += '\\';
        i += 2;
        continue;
      }
    }

    result += ch;
    i++;
  }

  // 非引号结尾时修剪尾部空白
  if (!inQuote) {
    result = trimTrailingWhitespace(result);
  }

  return result;
}

function trimTrailingWhitespace(s: string): string {
  let end = s.length;
  while (end > 0 && (s[end - 1] === ' ' || s[end - 1] === '\t')) {
    end--;
  }
  return s.slice(0, end);
}

function matchesSectionHeader(
  line: string,
  sectionLower: string,
  subsection: string | null,
): boolean {
  let i = 1;

  // 读取 section 名
  while (
    i < line.length &&
    line[i] !== ']' &&
    line[i] !== ' ' &&
    line[i] !== '\t' &&
    line[i] !== '"'
  ) {
    i++;
  }
  const foundSection = line.slice(1, i).toLowerCase();

  if (foundSection !== sectionLower) {
    return false;
  }

  if (subsection === null) {
    return i < line.length && line[i] === ']';
  }

  // 跳过空白
  while (i < line.length && (line[i] === ' ' || line[i] === '\t')) {
    i++;
  }

  // 必须有开引号
  if (i >= line.length || line[i] !== '"') {
    return false;
  }
  i++;

  // 读取 subsection（大小写敏感，支持 \\ 和 \" 转义）
  let foundSubsection = '';
  while (i < line.length && line[i] !== '"') {
    if (line[i] === '\\' && i + 1 < line.length) {
      const next = line[i + 1]!;
      if (next === '\\' || next === '"') {
        foundSubsection += next;
        i += 2;
        continue;
      }
      foundSubsection += next;
      i += 2;
      continue;
    }
    foundSubsection += line[i];
    i++;
  }

  // 必须有闭引号 + ']'
  if (i >= line.length || line[i] !== '"') {
    return false;
  }
  i++;

  if (i >= line.length || line[i] !== ']') {
    return false;
  }

  return foundSubsection === subsection;
}

function isKeyChar(ch: string): boolean {
  return (
    (ch >= 'a' && ch <= 'z') ||
    (ch >= 'A' && ch <= 'Z') ||
    (ch >= '0' && ch <= '9') ||
    ch === '-'
  );
}
