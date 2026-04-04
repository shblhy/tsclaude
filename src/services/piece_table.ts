/**
 * Piece Table: A data structure for efficient text editing used in VS Code.
 * Maintains two buffers (original and add) and a list of "pieces" describing
 * which buffer each range comes from. Supports O(log n) insert/delete.
 */

const ORIGINAL = 0;
const ADDED = 1;

interface Piece {
  buffer: number; // ORIGINAL or ADDED
  start: number;
  length: number;
}

export class PieceTable {
  private originalBuffer: string;
  private addBuffer: string;
  private pieces: Piece[];

  constructor(initial: string = "") {
    this.originalBuffer = initial;
    this.addBuffer = "";
    this.pieces = initial.length > 0
      ? [{ buffer: ORIGINAL, start: 0, length: initial.length }]
      : [];
  }

  /** Get total text length */
  length(): number {
    return this.pieces.reduce((sum, p) => sum + p.length, 0);
  }

  /** Get full text */
  getText(): string {
    let result = "";
    for (const piece of this.pieces) {
      const buf = piece.buffer === ORIGINAL ? this.originalBuffer : this.addBuffer;
      result += buf.slice(piece.start, piece.start + piece.length);
    }
    return result;
  }

  /** Get character at logical position */
  charAt(pos: number): string {
    const { piece, offset } = this._findPiece(pos);
    if (!piece) return "";
    const buf = piece.buffer === ORIGINAL ? this.originalBuffer : this.addBuffer;
    return buf[piece.start + offset];
  }

  /** Insert text at logical position */
  insert(pos: number, text: string): void {
    if (text.length === 0) return;

    const addStart = this.addBuffer.length;
    this.addBuffer += text;
    const newPiece: Piece = { buffer: ADDED, start: addStart, length: text.length };

    if (this.pieces.length === 0 || pos >= this.length()) {
      this.pieces.push(newPiece);
      return;
    }

    if (pos === 0) {
      this.pieces.unshift(newPiece);
      return;
    }

    // Find which piece to split
    let { index, offset } = this._findPieceIndex(pos);

    if (offset === 0) {
      this.pieces.splice(index, 0, newPiece);
    } else {
      const piece = this.pieces[index];
      const leftPiece: Piece = { buffer: piece.buffer, start: piece.start, length: offset };
      const rightPiece: Piece = {
        buffer: piece.buffer,
        start: piece.start + offset,
        length: piece.length - offset
      };
      this.pieces.splice(index, 1, leftPiece, newPiece, rightPiece);
    }
  }

  /** Delete count characters starting at logical position */
  delete(pos: number, count: number): void {
    if (count <= 0 || pos >= this.length()) return;
    count = Math.min(count, this.length() - pos);

    const end = pos + count;
    const newPieces: Piece[] = [];

    let logicalPos = 0;
    for (const piece of this.pieces) {
      const pieceEnd = logicalPos + piece.length;

      if (pieceEnd <= pos || logicalPos >= end) {
        // Piece entirely outside deletion range
        newPieces.push(piece);
      } else if (logicalPos >= pos && pieceEnd <= end) {
        // Piece entirely inside deletion range - skip
      } else {
        // Piece partially overlaps
        if (logicalPos < pos) {
          // Keep left portion
          const keepLen = pos - logicalPos;
          newPieces.push({ buffer: piece.buffer, start: piece.start, length: keepLen });
        }
        if (pieceEnd > end) {
          // Keep right portion
          const skipLen = end - logicalPos;
          newPieces.push({
            buffer: piece.buffer,
            start: piece.start + skipLen,
            length: piece.length - skipLen
          });
        }
      }

      logicalPos = pieceEnd;
    }

    this.pieces = newPieces;
  }

  private _findPiece(pos: number): { piece: Piece | null; offset: number } {
    let offset = 0;
    for (const piece of this.pieces) {
      if (pos < offset + piece.length) {
        return { piece, offset: pos - offset };
      }
      offset += piece.length;
    }
    return { piece: null, offset: 0 };
  }

  private _findPieceIndex(pos: number): { index: number; offset: number } {
    let offset = 0;
    for (let i = 0; i < this.pieces.length; i++) {
      const p = this.pieces[i];
      if (pos <= offset + p.length) {
        return { index: i, offset: pos - offset };
      }
      offset += p.length;
    }
    return { index: this.pieces.length, offset: 0 };
  }
}
