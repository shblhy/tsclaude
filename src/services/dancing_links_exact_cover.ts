// Dancing Links Exact Cover solver (Algorithm X with DLX)
// Solves exact cover: find a subset of rows such that each column has exactly one 1

interface DLXNode {
  left: DLXNode;
  right: DLXNode;
  up: DLXNode;
  down: DLXNode;
  column: ColumnNode;
  row: number;
}

interface ColumnNode extends DLXNode {
  size: number;
  name: string;
}

export class DancingLinksExactCover {
  private header: ColumnNode;
  private columns: ColumnNode[];
  private solution: number[][] = [];
  private results: number[][] = [];

  constructor(numColumns: number, columnNames?: string[]) {
    // Build header
    this.header = this.makeColumnNode('h');
    this.columns = [];

    let prev: ColumnNode = this.header;
    for (let i = 0; i < numColumns; i++) {
      const col = this.makeColumnNode(columnNames?.[i] ?? `c${i}`);
      col.left = prev;
      prev.right = col;
      prev = col;
      this.columns.push(col);
    }
    prev.right = this.header;
    this.header.left = prev;
  }

  private makeColumnNode(name: string): ColumnNode {
    const node = {} as ColumnNode;
    node.left = node;
    node.right = node;
    node.up = node;
    node.down = node;
    node.column = node;
    node.size = 0;
    node.name = name;
    node.row = -1;
    return node;
  }

  addRow(rowIndex: number, columns: number[]): void {
    let first: DLXNode | null = null;
    for (const c of columns) {
      const col = this.columns[c];
      const node: DLXNode = {
        left: null!, right: null!, up: col.up, down: col,
        column: col, row: rowIndex
      };
      col.up.down = node;
      col.up = node;
      col.size++;
      if (!first) {
        first = node;
        node.left = node;
        node.right = node;
      } else {
        node.left = first.left;
        node.right = first;
        first.left.right = node;
        first.left = node;
      }
    }
  }

  private cover(col: ColumnNode): void {
    col.right.left = col.left;
    col.left.right = col.right;
    for (let row = col.down; row !== col; row = row.down) {
      for (let j = row.right; j !== row; j = j.right) {
        j.down.up = j.up;
        j.up.down = j.down;
        j.column.size--;
      }
    }
  }

  private uncover(col: ColumnNode): void {
    for (let row = col.up; row !== col; row = row.up) {
      for (let j = row.left; j !== row; j = j.left) {
        j.column.size++;
        j.down.up = j;
        j.up.down = j;
      }
    }
    col.right.left = col;
    col.left.right = col;
  }

  private chooseColumn(): ColumnNode {
    let best = this.header.right as ColumnNode;
    for (let c = best.right as ColumnNode; c !== this.header; c = c.right as ColumnNode) {
      if (c.size < best.size) best = c;
    }
    return best;
  }

  private search(depth: number, maxSolutions: number): void {
    if (this.results.length >= maxSolutions) return;
    if (this.header.right === this.header) {
      this.results.push([...this.solution]);
      return;
    }
    const col = this.chooseColumn();
    if (col.size === 0) return;
    this.cover(col);
    for (let row = col.down; row !== col; row = row.down) {
      this.solution[depth] = row.row;
      for (let j = row.right; j !== row; j = j.right) this.cover(j.column);
      this.search(depth + 1, maxSolutions);
      for (let j = row.left; j !== row; j = j.left) this.uncover(j.column);
    }
    this.uncover(col);
  }

  solve(maxSolutions = 1): number[][] {
    this.solution = [];
    this.results = [];
    this.search(0, maxSolutions);
    return this.results;
  }
}

/** Helper: solve N-Queens using backtracking with exact cover checks */
export function solveNQueens(n: number): number[][] {
  const solutions: number[][] = [];
  const board: number[] = new Array(n).fill(-1);

  function isSafe(row: number, col: number): boolean {
    for (let r = 0; r < row; r++) {
      if (board[r] === col) return false;
      if (Math.abs(board[r] - col) === Math.abs(r - row)) return false;
    }
    return true;
  }

  function solve(row: number): void {
    if (row === n) {
      solutions.push([...board]);
      return;
    }
    for (let col = 0; col < n; col++) {
      if (isSafe(row, col)) {
        board[row] = col;
        solve(row + 1);
        board[row] = -1;
      }
    }
  }

  solve(0);
  return solutions;
}
