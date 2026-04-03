export interface EditOptions {
  replaceAll?: boolean;
}

export interface EditResult {
  content: string;
  replacements: number;
  unchanged: boolean;
}

export class InlineEditApplier {
  apply(
    original: string,
    oldString: string,
    newString: string,
    opts: EditOptions = {}
  ): EditResult {
    if (opts.replaceAll) {
      let count = 0;
      let result = original;
      while (result.includes(oldString)) {
        result = result.replace(oldString, newString);
        count++;
      }
      return { content: result, replacements: count, unchanged: count === 0 || original === result };
    }

    const firstIdx = original.indexOf(oldString);
    if (firstIdx === -1) {
      throw new Error(`old_string not found in content`);
    }
    const secondIdx = original.indexOf(oldString, firstIdx + 1);
    if (secondIdx !== -1) {
      throw new Error(`old_string appears multiple times — use replaceAll option`);
    }

    const content = original.slice(0, firstIdx) + newString + original.slice(firstIdx + oldString.length);
    const unchanged = content === original;
    return { content, replacements: 1, unchanged };
  }
}
