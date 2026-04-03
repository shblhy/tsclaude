export class Diff {
  static arrays<T>(oldArr: T[], newArr: T[]): { added: T[]; removed: T[] } {
    const oldSet = new Set(oldArr);
    const newSet = new Set(newArr);
    const added = newArr.filter(item => !oldSet.has(item));
    const removed = oldArr.filter(item => !newSet.has(item));
    return { added, removed };
  }

  static objects<T extends Record<string, any>>(
    oldObj: T,
    newObj: T
  ): {
    added: Partial<T>;
    removed: Partial<T>;
    changed: Record<string, { old: any; new: any }>;
  } {
    const added: Partial<T> = {};
    const removed: Partial<T> = {};
    const changed: Record<string, { old: any; new: any }> = {};

    for (const key in newObj) {
      if (!(key in oldObj)) {
        added[key] = newObj[key];
      } else if (oldObj[key] !== newObj[key]) {
        changed[key] = { old: oldObj[key], new: newObj[key] };
      }
    }

    for (const key in oldObj) {
      if (!(key in newObj)) {
        removed[key] = oldObj[key];
      }
    }

    return { added, removed, changed };
  }

  static strings(oldStr: string, newStr: string): string[] {
    const result: string[] = [];
    const oldLines = oldStr.split('\n');
    const newLines = newStr.split('\n');
    const maxLen = Math.max(oldLines.length, newLines.length);

    for (let i = 0; i < maxLen; i++) {
      const oldLine = oldLines[i];
      const newLine = newLines[i];

      if (oldLine !== newLine) {
        if (oldLine !== undefined) result.push(`- ${oldLine}`);
        if (newLine !== undefined) result.push(`+ ${newLine}`);
      }
    }

    return result;
  }
}
