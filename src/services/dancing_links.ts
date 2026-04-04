/**
 * DancingLinks - Knuth 的舞蹈链算法（Algorithm X）
 * - 解决精确覆盖问题
 * - 每一行覆盖一组列，找到一组行使得每列恰好被覆盖一次
 */

interface Cell {
  left: number;
  right: number;
  up: number;
  down: number;
  col: number;
  row: number;
}

export class DancingLinks {
  private cols: number;
  private cells: Cell[];
  private colSize: number[];
  private head: number;
  private solution: number[] = [];
  private found = false;
  private rowCount = 0;

  constructor(cols: number) {
    this.cols = cols;
    this.colSize = new Array(cols).fill(0);
    // Header: index 0, Columns: 1..cols
    this.cells = [];
    // Build header row: head <-> col1 <-> col2 <-> ... <-> colN
    for (let i = 0; i <= cols; i++) {
      this.cells.push({ left: i - 1, right: i + 1, up: i, down: i, col: i - 1, row: -1 });
    }
    // Fix circular links
    this.cells[0].left = cols;
    this.cells[cols].right = 0;
    this.head = 0;
  }

  addRow(coveredCols: number[]): void {
    const rowId = this.rowCount++;
    const rowStart = this.cells.length;

    for (let i = 0; i < coveredCols.length; i++) {
      const c = coveredCols[i] + 1; // column header index
      const idx = this.cells.length;

      // Insert above current column header
      const colUp = this.cells[c].up;
      this.cells.push({
        left: idx - 1,
        right: idx + 1,
        up: colUp,
        down: c,
        col: c,
        row: rowId
      });
      this.cells[colUp].down = idx;
      this.cells[c].up = idx;
      this.colSize[coveredCols[i]]++;
    }

    // Fix left/right circular links for this row
    const rowEnd = this.cells.length - 1;
    this.cells[rowStart].left = rowEnd;
    this.cells[rowEnd].right = rowStart;
    for (let i = rowStart + 1; i <= rowEnd; i++) {
      this.cells[i].left = i - 1;
      this.cells[i - 1].right = i;
    }
  }

  private cover(c: number): void {
    // Unlink column header
    this.cells[this.cells[c].right].left = this.cells[c].left;
    this.cells[this.cells[c].left].right = this.cells[c].right;

    // Remove rows containing this column
    for (let r = this.cells[c].down; r !== c; r = this.cells[r].down) {
      for (let j = this.cells[r].right; j !== r; j = this.cells[j].right) {
        this.cells[this.cells[j].down].up = this.cells[j].up;
        this.cells[this.cells[j].up].down = this.cells[j].down;
        this.colSize[this.cells[j].col - 1]--;
      }
    }
  }

  private uncover(c: number): void {
    for (let r = this.cells[c].up; r !== c; r = this.cells[r].up) {
      for (let j = this.cells[r].left; j !== r; j = this.cells[j].left) {
        this.colSize[this.cells[j].col - 1]++;
        this.cells[this.cells[j].down].up = j;
        this.cells[this.cells[j].up].down = j;
      }
    }
    this.cells[this.cells[c].right].left = c;
    this.cells[this.cells[c].left].right = c;
  }

  private search(): void {
    if (this.found) return;
    if (this.cells[this.head].right === this.head) {
      this.found = true;
      return;
    }

    // Choose column with minimum size (MRV heuristic)
    let c = this.cells[this.head].right;
    for (let j = c; j !== this.head; j = this.cells[j].right) {
      if (this.colSize[j - 1] < this.colSize[c - 1]) c = j;
    }

    this.cover(c);
    for (let r = this.cells[c].down; r !== c; r = this.cells[r].down) {
      this.solution.push(this.cells[r].row);
      for (let j = this.cells[r].right; j !== r; j = this.cells[j].right) {
        this.cover(this.cells[j].col);
      }
      this.search();
      if (this.found) return;
      this.solution.pop();
      for (let j = this.cells[r].left; j !== r; j = this.cells[j].left) {
        this.uncover(this.cells[j].col);
      }
    }
    this.uncover(c);
  }

  solve(): number[] | null {
    this.solution = [];
    this.found = false;
    this.search();
    return this.found ? [...this.solution] : null;
  }
}
