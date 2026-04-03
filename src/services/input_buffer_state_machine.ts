/**
 * 第3层：服务层 - 输入缓冲区状态机
 *
 * 对应 Claude Code REPL 输入处理的状态管理
 * 追踪用户输入状态：IDLE、TYPING、MULTILINE、SUBMITTED、ESCAPE
 */

export enum InputState {
  IDLE = "IDLE",
  TYPING = "TYPING",
  MULTILINE = "MULTILINE",
  SUBMITTED = "SUBMITTED",
  ESCAPE = "ESCAPE",
}

export class InputBufferStateMachine {
  private _buffer = "";
  private _state: InputState = InputState.IDLE;
  private _cursor = 0;

  get state(): InputState {
    return this._state;
  }

  get buffer(): string {
    return this._buffer;
  }

  get cursorPosition(): number {
    return this._cursor;
  }

  get lineCount(): number {
    if (!this._buffer) return 1;
    return this._buffer.split("\n").length;
  }

  onCharacter(char: string): void {
    const before = this._buffer.slice(0, this._cursor);
    const after = this._buffer.slice(this._cursor);
    this._buffer = before + char + after;
    this._cursor++;
    if (this._state === InputState.IDLE || this._state === InputState.ESCAPE) {
      this._state = InputState.TYPING;
    }
  }

  onNewline(): void {
    // If the buffer ends with a backslash, enter multiline mode
    if (this._buffer.endsWith("\\")) {
      this._buffer = this._buffer + "\n";
      this._cursor = this._buffer.length;
      this._state = InputState.MULTILINE;
    }
  }

  onBackspace(): void {
    if (this._cursor === 0) return;
    const before = this._buffer.slice(0, this._cursor - 1);
    const after = this._buffer.slice(this._cursor);
    this._buffer = before + after;
    this._cursor--;
    if (this._buffer.length === 0) {
      this._state = InputState.IDLE;
    }
  }

  onEscape(): void {
    this._state = InputState.ESCAPE;
  }

  onSubmit(): string | null {
    if (this._state === InputState.IDLE) return null;
    const value = this._buffer;
    this._state = InputState.SUBMITTED;
    return value;
  }

  reset(): void {
    this._buffer = "";
    this._cursor = 0;
    this._state = InputState.IDLE;
  }

  moveCursorLeft(): void {
    if (this._cursor > 0) this._cursor--;
  }

  moveCursorRight(): void {
    if (this._cursor < this._buffer.length) this._cursor++;
  }
}
