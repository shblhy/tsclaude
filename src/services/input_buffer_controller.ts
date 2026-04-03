export class InputBufferController {
  private _value = "";
  private _cursor = 0;

  get value(): string {
    return this._value;
  }

  get cursor(): number {
    return this._cursor;
  }

  setValue(text: string): void {
    this._value = text;
    this._cursor = Math.min(this._cursor, text.length);
  }

  insert(ch: string): void {
    const before = this._value.slice(0, this._cursor);
    const after = this._value.slice(this._cursor);
    this._value = before + ch + after;
    this._cursor += ch.length;
  }

  backspace(): void {
    if (this._cursor === 0) return;
    this._value =
      this._value.slice(0, this._cursor - 1) + this._value.slice(this._cursor);
    this._cursor--;
  }

  delete(): void {
    if (this._cursor >= this._value.length) return;
    this._value =
      this._value.slice(0, this._cursor) + this._value.slice(this._cursor + 1);
  }

  moveCursorLeft(): void {
    this._cursor = Math.max(0, this._cursor - 1);
  }

  moveCursorRight(): void {
    this._cursor = Math.min(this._value.length, this._cursor + 1);
  }

  moveCursorTo(pos: number): void {
    this._cursor = Math.max(0, Math.min(this._value.length, pos));
  }

  moveToHome(): void {
    this._cursor = 0;
  }

  moveToEnd(): void {
    this._cursor = this._value.length;
  }

  clear(): void {
    this._value = "";
    this._cursor = 0;
  }
}
