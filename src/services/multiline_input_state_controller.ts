/**
 * 第3层：业务逻辑层 - 多行输入状态控制器
 *
 * 管理终端 REPL 的多行输入模式：
 * - 单行模式：Enter 直接提交
 * - 多行模式（Option+Enter 触发）：Enter 换行，Ctrl+D / Escape+Enter 提交
 *
 * 对应 Claude Code 中 multilineEditorState.ts 的核心状态机。
 */

export const enum InputMode {
  SingleLine = 'single',
  MultiLine = 'multi',
}

export class MultilineInputStateController {
  private _mode: InputMode = InputMode.SingleLine;
  private _lines: string[] = [''];
  private _currentLineIndex: number = 0;
  private _submittedText: string | null = null;

  get mode(): InputMode {
    return this._mode;
  }

  get lines(): string[] {
    return [...this._lines];
  }

  get currentLine(): string {
    return this._lines[this._currentLineIndex] ?? '';
  }

  get currentLineIndex(): number {
    return this._currentLineIndex;
  }

  get submittedText(): string | null {
    return this._submittedText;
  }

  /** 追加字符到当前行 */
  typeChar(ch: string): void {
    this._lines[this._currentLineIndex] =
      (this._lines[this._currentLineIndex] ?? '') + ch;
  }

  /** 退格：删除当前行最后一个字符，或在行首合并到上一行 */
  backspace(): void {
    const line = this._lines[this._currentLineIndex] ?? '';
    if (line.length > 0) {
      this._lines[this._currentLineIndex] = line.slice(0, -1);
    } else if (this._currentLineIndex > 0) {
      // 合并到上一行
      const prevLine = this._lines[this._currentLineIndex - 1];
      this._lines.splice(this._currentLineIndex, 1);
      this._currentLineIndex--;
      this._lines[this._currentLineIndex] = prevLine;
    }
  }

  /** 清空当前行 */
  backspaceAll(): void {
    this._lines[this._currentLineIndex] = '';
  }

  /**
   * 回车：
   * - 单行模式：提交并返回 true
   * - 多行模式：换行并返回 false
   */
  enterNewline(): boolean {
    if (this._mode === InputMode.SingleLine) {
      this._submittedText = this._lines[0] ?? '';
      return true;
    }
    // 多行模式：在当前行后插入新行
    this._lines.splice(this._currentLineIndex + 1, 0, '');
    this._currentLineIndex++;
    return false;
  }

  /** 切换到多行模式 */
  enableMultiline(): void {
    this._mode = InputMode.MultiLine;
  }

  /** 提交多行内容（多行模式中的显式提交） */
  submit(): void {
    this._submittedText = this._lines.join('\n');
  }

  /** 重置所有状态为初始单行空白 */
  reset(): void {
    this._mode = InputMode.SingleLine;
    this._lines = [''];
    this._currentLineIndex = 0;
    this._submittedText = null;
  }
}
