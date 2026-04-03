export enum PatchError {
  EMPTY = "EMPTY",
  MISSING_HEADER = "MISSING_HEADER",
  MISSING_HUNK = "MISSING_HUNK",
}

export interface ValidationResult {
  valid: boolean;
  errors: PatchError[];
}

export interface FilePaths {
  from: string;
  to: string;
}

export class PatchValidationChecker {
  validate(patch: string): ValidationResult {
    const errors: PatchError[] = [];

    if (!patch || patch.trim().length === 0) {
      return { valid: false, errors: [PatchError.EMPTY] };
    }

    const hasFrom = /^--- /m.test(patch);
    const hasTo = /^\+\+\+ /m.test(patch);
    if (!hasFrom || !hasTo) {
      errors.push(PatchError.MISSING_HEADER);
    }

    const hasHunk = /^@@ /m.test(patch);
    if (!hasHunk) {
      errors.push(PatchError.MISSING_HUNK);
    }

    return { valid: errors.length === 0, errors };
  }

  hunkCount(patch: string): number {
    return (patch.match(/^@@/gm) ?? []).length;
  }

  filePaths(patch: string): FilePaths {
    const fromMatch = patch.match(/^--- (.+)$/m);
    const toMatch = patch.match(/^\+\+\+ (.+)$/m);
    return {
      from: fromMatch ? fromMatch[1].trim() : "",
      to: toMatch ? toMatch[1].trim() : "",
    };
  }

  isAddOnly(patch: string): boolean {
    const lines = patch.split("\n");
    return lines
      .filter(l => l.startsWith("-") && !l.startsWith("---"))
      .length === 0;
  }
}
