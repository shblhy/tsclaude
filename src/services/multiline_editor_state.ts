/**
 * 第3层：服务层 - 多行输入编辑器状态机
 *
 * 功能：
 * 1. 逐行追加，分析是否"完整"（可提交）
 * 2. 括号配对检测（()/[]/{}）
 * 3. 代码块（三反引号）检测
 * 4. 反斜杠续行检测
 * 5. 粘贴模式（多行直接视为完整）
 * 6. 缩进提示（基于未闭合深度）
 */

export interface CompletionAnalysis {
  /** 输入是否可以提交（括号闭合、无续行、代码块关闭） */
  isComplete: boolean;
  /** 未闭合括号数 */
  openBrackets: number;
  /** 是否在代码块内（``` ... ```） */
  inCodeBlock: boolean;
  /** 末尾是否有反斜杠续行 */
  hasContinuation: boolean;
}

/**
 * 分析多行文本是否完整
 */
export function analyzeCompletion(text: string): CompletionAnalysis {
  const lines = text.split('\n');
  let openBrackets = 0;
  let inCodeBlock = false;
  let inString: string | null = null; // '"' | "'" | null

  for (const line of lines) {
    let i = 0;

    // 检测三反引号（代码块切换，忽略行内字符串）
    const tripleBacktick = line.match(/^```/);
    if (tripleBacktick) {
      inCodeBlock = !inCodeBlock;
      continue;
    }

    if (inCodeBlock) continue;

    // 逐字符分析
    while (i < line.length) {
      const ch = line[i];

      // 字符串内跳过括号计数
      if (inString) {
        if (ch === inString && line[i - 1] !== '\\') inString = null;
        i++;
        continue;
      }

      if (ch === '"' || ch === "'") {
        inString = ch;
      } else if (ch === '(' || ch === '[' || ch === '{') {
        openBrackets++;
      } else if (ch === ')' || ch === ']' || ch === '}') {
        openBrackets = Math.max(0, openBrackets - 1);
      }
      i++;
    }
  }

  const lastLine = lines[lines.length - 1] ?? '';
  const hasContinuation = lastLine.endsWith('\\');

  return {
    isComplete: openBrackets === 0 && !inCodeBlock && !hasContinuation,
    openBrackets,
    inCodeBlock,
    hasContinuation,
  };
}

export class MultiLineEditorState {
  private _lines: string[] = [];
  private _pasteMode = false;

  /** 当前行数 */
  get lineCount(): number {
    return this._lines.length;
  }

  /** 追加一行 */
  appendLine(line: string): void {
    this._pasteMode = false;
    this._lines.push(line);
  }

  /** 粘贴多行内容（视为完整） */
  paste(text: string): void {
    this._lines = text.split('\n');
    this._pasteMode = true;
  }

  /** 是否可以提交 */
  isComplete(): boolean {
    if (this._lines.length === 0) return true;
    if (this._pasteMode) return true;
    return analyzeCompletion(this.getFullText()).isComplete;
  }

  /** 计算缩进提示（2空格×未闭合深度） */
  indentHint(): string {
    const { openBrackets } = analyzeCompletion(this.getFullText());
    return '  '.repeat(openBrackets);
  }

  /** 获取完整文本 */
  getFullText(): string {
    return this._lines.join('\n');
  }

  /** 重置状态 */
  reset(): void {
    this._lines = [];
    this._pasteMode = false;
  }
}
