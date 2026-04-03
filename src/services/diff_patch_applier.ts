/**
 * DiffPatchApplier - 差分补丁应用器
 *
 * 将一系列文本补丁（替换/插入/删除操作）应用到原始文本上，
 * 生成修改后的文本。支持多补丁批量应用和合法性校验。
 */
export interface TextPatch {
  start: number;
  end: number;
  replacement: string;
}

export class DiffPatchApplier {
  /**
   * 应用补丁列表到文本
   */
  apply(text: string, patches: TextPatch[]): string {
    if (patches.length === 0) return text;

    if (!this.validate(text, patches)) {
      // Check specifically for overlaps to give better error
      const sorted = [...patches].sort((a, b) => a.start - b.start);
      for (let i = 1; i < sorted.length; i++) {
        if (sorted[i].start < sorted[i - 1].end) {
          throw new Error(`Patches overlap: patch at [${sorted[i-1].start},${sorted[i-1].end}] and [${sorted[i].start},${sorted[i].end}]`);
        }
      }
      throw new Error('Invalid patches: out of bounds');
    }

    // Apply in reverse order to preserve indices
    const sorted = [...patches].sort((a, b) => b.start - a.start);
    let result = text;
    for (const patch of sorted) {
      result = result.slice(0, patch.start) + patch.replacement + result.slice(patch.end);
    }
    return result;
  }

  /**
   * 校验补丁列表是否合法
   */
  validate(text: string, patches: TextPatch[]): boolean {
    for (const patch of patches) {
      if (patch.start < 0 || patch.end > text.length || patch.start > patch.end) {
        return false;
      }
    }

    // Check for overlaps
    const sorted = [...patches].sort((a, b) => a.start - b.start);
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i].start < sorted[i - 1].end) {
        return false;
      }
    }

    return true;
  }
}
