export class ColumnarTransposition {
  private order: number[];
  private cols: number;

  constructor(key: string) {
    this.cols = key.length;
    const sorted = key.toUpperCase().split("").map((ch, i) => ({ ch, i }))
      .sort((a, b) => a.ch < b.ch ? -1 : a.ch > b.ch ? 1 : a.i - b.i);
    this.order = sorted.map(x => x.i);
  }

  encrypt(text: string): string {
    const t = text.toUpperCase().replace(/[^A-Z]/g, "");
    const rows = Math.ceil(t.length / this.cols);
    const padded = t.padEnd(rows * this.cols, "X");
    let result = "";
    for (const col of this.order) {
      for (let r = 0; r < rows; r++) {
        result += padded[r * this.cols + col];
      }
    }
    return result;
  }

  decrypt(text: string): string {
    const rows = Math.ceil(text.length / this.cols);
    const fullCols = text.length % this.cols;
    const colLengths = Array(this.cols).fill(rows);
    if (fullCols !== 0) {
      // Some columns are shorter
      const shortCols = this.cols - fullCols;
      // The last `shortCols` columns in order have rows-1 length
    }

    // Determine column lengths
    const lengths: number[] = [];
    const totalCells = rows * this.cols;
    const extra = text.length - (rows - 1) * this.cols;
    for (let i = 0; i < this.cols; i++) {
      lengths.push(rows);
    }
    // If text.length is not divisible by cols, last few columns are shorter
    if (text.length % this.cols !== 0) {
      const shortCount = this.cols - (text.length % this.cols);
      // The columns that come last in order get shorter lengths
      for (let i = this.cols - shortCount; i < this.cols; i++) {
        lengths[this.order[i]] = rows - 1;
      }
    }

    // Fill columns
    const cols: string[] = Array(this.cols).fill("");
    let idx = 0;
    for (const col of this.order) {
      cols[col] = text.slice(idx, idx + lengths[col]);
      idx += lengths[col];
    }

    // Read by rows
    let result = "";
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (r < cols[c].length) result += cols[c][r];
      }
    }
    return result;
  }
}
