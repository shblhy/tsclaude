/**
 * 第2层：UI 层 - 终端 Markdown 渲染器
 *
 * 将 Markdown 文本转换为含 ANSI 转义的终端输出：
 * - 标题着色（# ## ###）
 * - 粗体/斜体
 * - 行内代码
 * - 代码块（支持语法高亮）
 * - 无序/有序列表
 * - 链接
 * - 分隔线
 */

// ANSI 码
const RESET     = '\x1b[0m';
const BOLD      = '\x1b[1m';
const DIM       = '\x1b[2m';
const ITALIC    = '\x1b[3m';
const UNDERLINE = '\x1b[4m';
const CYAN      = '\x1b[36m';
const YELLOW    = '\x1b[33m';
const GREEN     = '\x1b[32m';
const BLUE      = '\x1b[34m';
const GRAY      = '\x1b[90m';
const BG_GRAY   = '\x1b[48;5;236m';

export class MarkdownRenderer {
  /** 渲染 Markdown 为终端 ANSI 文本 */
  static render(md: string): string {
    if (!md) return md;

    const lines = md.split('\n');
    const output: string[] = [];
    let inCodeBlock = false;
    let codeLang = '';
    let codeLines: string[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // 代码块开始/结束
      if (line.trimStart().startsWith('```')) {
        if (!inCodeBlock) {
          inCodeBlock = true;
          codeLang = line.trimStart().slice(3).trim();
          codeLines = [];
          continue;
        } else {
          // 代码块结束
          inCodeBlock = false;
          const codeContent = codeLines.join('\n');
          output.push(`${BG_GRAY}${codeContent}${RESET}`);
          continue;
        }
      }

      if (inCodeBlock) {
        codeLines.push(line);
        continue;
      }

      output.push(this.renderLine(line));
    }

    // 未关闭的代码块
    if (inCodeBlock && codeLines.length > 0) {
      output.push(`${BG_GRAY}${codeLines.join('\n')}${RESET}`);
    }

    return output.join('\n');
  }

  private static renderLine(line: string): string {
    // 分隔线
    if (/^---+$/.test(line.trim()) || /^\*\*\*+$/.test(line.trim()) || /^___+$/.test(line.trim())) {
      return `${DIM}${'─'.repeat(40)}${RESET}`;
    }

    // 标题
    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      if (level === 1) return `${BOLD}${BLUE}${text}${RESET}`;
      if (level === 2) return `${BOLD}${CYAN}${text}${RESET}`;
      return `${BOLD}${text}${RESET}`;
    }

    // 无序列表
    const ulMatch = line.match(/^(\s*)[-*]\s+(.+)$/);
    if (ulMatch) {
      const indent = ulMatch[1];
      const content = this.renderInline(ulMatch[2]);
      return `${indent}${GREEN}•${RESET} ${content}`;
    }

    // 有序列表
    const olMatch = line.match(/^(\s*)(\d+)\.\s+(.+)$/);
    if (olMatch) {
      const indent = olMatch[1];
      const num = olMatch[2];
      const content = this.renderInline(olMatch[3]);
      return `${indent}${GREEN}${num}.${RESET} ${content}`;
    }

    // 普通行：渲染行内元素
    return this.renderInline(line);
  }

  /** 渲染行内元素：粗体、斜体、行内代码、链接 */
  private static renderInline(text: string): string {
    let result = text;

    // 行内代码 `code`
    result = result.replace(/`([^`]+)`/g, `${YELLOW}$1${RESET}`);

    // 链接 [text](url)
    result = result.replace(/\[([^\]]+)\]\(([^)]+)\)/g, `${UNDERLINE}${CYAN}$1${RESET} ${DIM}($2)${RESET}`);

    // 粗体 **text** 或 __text__
    result = result.replace(/\*\*([^*]+)\*\*/g, `${BOLD}$1${RESET}`);
    result = result.replace(/__([^_]+)__/g, `${BOLD}$1${RESET}`);

    // 斜体 *text* 或 _text_（注意不与粗体冲突）
    result = result.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, `${ITALIC}$1${RESET}`);

    return result;
  }
}
