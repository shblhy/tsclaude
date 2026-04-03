/**
 * 第3层：服务层 - 补丁生成器
 *
 * 生成标准 unified diff 格式的补丁：
 * - 支持文件创建/删除/修改
 * - 生成 hunk 头（@@ -a,b +c,d @@）
 * - 包含上下文行
 * - 兼容 git apply 和 patch 命令
 */

export interface PatchOptions {
  context?: number;
}

export class PatchGenerator {
  private context: number;

  constructor(options: PatchOptions = {}) {
    this.context = options.context ?? 3;
  }

  generate(filename: string, oldContent: string, newContent: string): string {
    if (oldContent === newContent) return '';

    const oldLines = this.splitLines(oldContent);
    const newLines = this.splitLines(newContent);

    const isCreation = oldContent === '';
    const isDeletion = newContent === '';

    const lines: string[] = [];
    lines.push(`--- ${isCreation ? '/dev/null' : filename}`);
    lines.push(`+++ ${isDeletion ? '/dev/null' : filename}`);

    const hunks = this.generateHunks(oldLines, newLines);
    for (const hunk of hunks) {
      lines.push(hunk);
    }

    return lines.join('\n');
  }

  private generateHunks(oldLines: string[], newLines: string[]): string[] {
    const diff = this.computeDiff(oldLines, newLines);
    const hunks: string[] = [];
    let currentHunk: string[] = [];
    let oldStart = 1;
    let newStart = 1;
    let oldCount = 0;
    let newCount = 0;

    for (let i = 0; i < diff.length; i++) {
      const line = diff[i];

      if (line.type === 'same') {
        currentHunk.push(` ${line.content}`);
        oldCount++;
        newCount++;
      } else if (line.type === 'del') {
        currentHunk.push(`-${line.content}`);
        oldCount++;
      } else if (line.type === 'add') {
        currentHunk.push(`+${line.content}`);
        newCount++;
      }
    }

    if (currentHunk.length > 0) {
      const header = `@@ -${oldStart},${oldCount} +${newStart},${newCount} @@`;
      hunks.push(header);
      hunks.push(...currentHunk);
    }

    return hunks;
  }

  private computeDiff(oldLines: string[], newLines: string[]): Array<{ type: 'same' | 'del' | 'add'; content: string }> {
    const result: Array<{ type: 'same' | 'del' | 'add'; content: string }> = [];
    let i = 0;
    let j = 0;

    while (i < oldLines.length || j < newLines.length) {
      if (i < oldLines.length && j < newLines.length && oldLines[i] === newLines[j]) {
        result.push({ type: 'same', content: oldLines[i] });
        i++;
        j++;
      } else if (i < oldLines.length && (j >= newLines.length || !newLines.includes(oldLines[i]))) {
        result.push({ type: 'del', content: oldLines[i] });
        i++;
      } else if (j < newLines.length) {
        result.push({ type: 'add', content: newLines[j] });
        j++;
      }
    }

    return result;
  }

  private splitLines(text: string): string[] {
    if (!text) return [];
    return text.split('\n');
  }
}
