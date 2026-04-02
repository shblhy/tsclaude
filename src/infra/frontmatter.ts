/**
 * 第1层：基础设施层 - 简易 Frontmatter 解析与 Brace 展开
 *
 * 对应 Claude Code 的 frontmatterParser.ts（简化版，无 YAML 依赖）
 *
 * 核心职责：
 * - 解析 --- 分隔的 markdown frontmatter（简单 key: value 格式）
 * - Brace 展开（如 *.{ts,tsx} → [*.ts, *.tsx]）
 * - 路径分割（逗号分隔，brace 内逗号不分割）
 */

export type FrontmatterData = Record<string, string>;

export type ParsedMarkdown = {
  frontmatter: FrontmatterData;
  content: string;
};

const FRONTMATTER_REGEX = /^---\s*\n([\s\S]*?)---\s*\n?/;

/**
 * 解析 markdown frontmatter（简单 key: value 格式）
 * 不依赖 YAML 库，使用正则逐行解析
 */
export function parseFrontmatter(markdown: string): ParsedMarkdown {
  const match = markdown.match(FRONTMATTER_REGEX);

  if (!match) {
    return { frontmatter: {}, content: markdown };
  }

  const frontmatterText = match[1] || '';
  const content = markdown.slice(match[0].length);
  const frontmatter: FrontmatterData = {};

  for (const line of frontmatterText.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // 匹配 key: value 格式
    const kvMatch = trimmed.match(/^([a-zA-Z_][\w-]*):\s*(.*)$/);
    if (kvMatch) {
      const key = kvMatch[1]!;
      let value = (kvMatch[2] || '').trim();

      // 剥离引号
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }

      frontmatter[key] = value;
    }
  }

  return { frontmatter, content };
}

/**
 * 展开 brace 模式
 * @example expandBraces('src/*.{ts,tsx}') → ['src/*.ts', 'src/*.tsx']
 * @example expandBraces('{a,b}/{c,d}') → ['a/c', 'a/d', 'b/c', 'b/d']
 */
export function expandBraces(pattern: string): string[] {
  const braceMatch = pattern.match(/^([^{]*)\{([^}]+)\}(.*)$/);

  if (!braceMatch) {
    return [pattern];
  }

  const prefix = braceMatch[1] || '';
  const alternatives = braceMatch[2] || '';
  const suffix = braceMatch[3] || '';

  const parts = alternatives.split(',').map(alt => alt.trim());
  const expanded: string[] = [];

  for (const part of parts) {
    expanded.push(...expandBraces(prefix + part + suffix));
  }

  return expanded;
}

/**
 * 分割 frontmatter 中的路径列表
 * - 逗号分隔
 * - brace 内逗号不分割
 * - 自动展开 brace 模式
 * - 接受字符串或字符串数组
 */
export function splitPathInFrontmatter(input: string | string[]): string[] {
  if (Array.isArray(input)) {
    return input.flatMap(splitPathInFrontmatter);
  }
  if (typeof input !== 'string') {
    return [];
  }

  const parts: string[] = [];
  let current = '';
  let braceDepth = 0;

  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (char === '{') {
      braceDepth++;
      current += char;
    } else if (char === '}') {
      braceDepth--;
      current += char;
    } else if (char === ',' && braceDepth === 0) {
      const trimmed = current.trim();
      if (trimmed) parts.push(trimmed);
      current = '';
    } else {
      current += char;
    }
  }

  const trimmed = current.trim();
  if (trimmed) parts.push(trimmed);

  return parts
    .filter(p => p.length > 0)
    .flatMap(pattern => expandBraces(pattern));
}
