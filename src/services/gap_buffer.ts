/**
 * Gap Buffer: A data structure for efficient text editing.
 * Maintains a gap (free space) at the cursor position, allowing O(1)
 * insert/delete at the cursor and O(n) cursor movement.
 * Used in text editors like Emacs and GNU Emacs.
 */

export class GapBuffer {
  private buf: string[];
  private gapStart: number;
  private gapEnd: number;
  private readonly INITIAL_GAP = 16;

  constructor(initialCapacity: number = 64) {
    this.buf = new Array(initialCapacity).fill("");
    this.gapStart = 0;
    this.gapEnd = initialCapacity;
  }

  /** Insert text at current cursor position */
  insert(text: string): void {
    for (const ch of text) {
      if (this.gapStart === this.gapEnd) {
        this._expandGap();
      }
      this.buf[this.gapStart] = ch;
      this.gapStart++;
    }
  }

  /** Delete count characters before cursor (backspace) */
  delete(count: number = 1): void {
    const actual = Math.min(count, this.gapStart);
    this.gapStart -= actual;
  }

  /** Delete count characters after cursor (delete key) */
  deleteForward(count: number = 1): void {
    const actual = Math.min(count, this.buf.length - this.gapEnd);
    this.gapEnd += actual;
  }

  /** Move cursor to absolute position */
  moveCursor(pos: number): void {
    const textLen = this.length();
    pos = Math.max(0, Math.min(pos, textLen));

    const currentPos = this.gapStart;
    if (pos < currentPos) {
      // Move gap left
      const delta = currentPos - pos;
      for (let i = 0; i < delta; i++) {
        this.gapEnd--;
        this.gapStart--;
        this.buf[this.gapEnd] = this.buf[this.gapStart];
        this.buf[this.gapStart] = "";
      }
    } else if (pos > currentPos) {
      // Move gap right
      const delta = pos - currentPos;
      for (let i = 0; i < delta; i++) {
        this.buf[this.gapStart] = this.buf[this.gapEnd];
        this.buf[this.gapEnd] = "";
        this.gapStart++;
        this.gapEnd++;
      }
    }
  }

  /** Get current cursor position */
  getCursor(): number {
    return this.gapStart;
  }

  /** Get total text length (excluding gap) */
  length(): number {
    return this.buf.length - (this.gapEnd - this.gapStart);
  }

  /** Get the full text content */
  getText(): string {
    const left = this.buf.slice(0, this.gapStart).join("");
    const right = this.buf.slice(this.gapEnd).join("");
    return left + right;
  }

  /** Get character at logical position */
  charAt(pos: number): string {
    if (pos < this.gapStart) {
      return this.buf[pos];
    }
    return this.buf[pos + (this.gapEnd - this.gapStart)];
  }

  private _expandGap(): void {
    const text = this.getText();
    const newSize = this.buf.length + this.INITIAL_GAP + Math.floor(this.buf.length / 2);
    const newBuf = new Array(newSize).fill("");
    const pos = this.gapStart;

    // Copy left of gap
    for (let i = 0; i < pos; i++) newBuf[i] = text[i];
    // Leave new gap
    const newGapEnd = pos + this.INITIAL_GAP + Math.floor(this.buf.length / 2);
    // Copy right of gap
    for (let i = pos; i < text.length; i++) newBuf[i + (newGapEnd - pos)] = text[i];

    this.buf = newBuf;
    this.gapEnd = newGapEnd;
    this.gapStart = pos;
  }
}
