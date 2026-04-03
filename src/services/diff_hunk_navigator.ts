/**
 * 第3层：业务逻辑层 - Diff 区块导航器
 *
 * 解析 unified diff 格式，将 hunk 分割并支持前/后导航。
 * 对应 Claude Code 的 diff 展示和键盘导航逻辑。
 */

export const enum HunkType {
  Added = 'added',
  Removed = 'removed',
  Context = 'context',
  Header = 'header',
}

export interface ParsedHunk {
  /** @@ ... @@ 行 */
  header: string;
  /** hunk 中的所有行（不含 header） */
  lines: string[];
  /** 新增行数 */
  addedLines: number;
  /** 删除行数 */
  removedLines: number;
}

/** 解析 unified diff，返回 hunk 列表 */
function parseHunks(diff: string): ParsedHunk[] {
  const lines = diff.split('\n');
  const hunks: ParsedHunk[] = [];
  let current: { header: string; lines: string[] } | null = null;

  for (const line of lines) {
    if (line.startsWith('@@')) {
      if (current) {
        hunks.push(buildHunk(current));
      }
      current = { header: line, lines: [] };
    } else if (current) {
      current.lines.push(line);
    }
  }
  if (current) {
    hunks.push(buildHunk(current));
  }
  return hunks;
}

function buildHunk(raw: { header: string; lines: string[] }): ParsedHunk {
  let addedLines = 0;
  let removedLines = 0;
  for (const line of raw.lines) {
    if (line.startsWith('+')) addedLines++;
    else if (line.startsWith('-')) removedLines++;
  }
  return {
    header: raw.header,
    lines: raw.lines,
    addedLines,
    removedLines,
  };
}

export class DiffHunkNavigator {
  private readonly hunks: ParsedHunk[];
  private _index = 0;

  constructor(diff: string) {
    this.hunks = parseHunks(diff);
  }

  /** 总 hunk 数 */
  get hunkCount(): number {
    return this.hunks.length;
  }

  /** 当前 hunk 索引（0-based） */
  get currentIndex(): number {
    return this._index;
  }

  /** 是否在第一个 hunk */
  get isAtFirst(): boolean {
    return this._index === 0;
  }

  /** 是否在最后一个 hunk */
  get isAtLast(): boolean {
    return this._index === this.hunks.length - 1;
  }

  /** 前进到下一个 hunk */
  next(): void {
    if (this._index < this.hunks.length - 1) {
      this._index++;
    }
  }

  /** 退回到上一个 hunk */
  prev(): void {
    if (this._index > 0) {
      this._index--;
    }
  }

  /** 跳转到指定 hunk */
  goTo(index: number): void {
    if (index >= 0 && index < this.hunks.length) {
      this._index = index;
    }
  }

  /** 获取当前 hunk 数据 */
  currentHunk(): ParsedHunk {
    return this.hunks[this._index] ?? { header: '', lines: [], addedLines: 0, removedLines: 0 };
  }
}
