/**
 * CodeSmellDetector - 代码坏味道检测器
 *
 * 静态分析代码检测常见坏味道：
 * - 过长函数
 * - 参数过多
 * - 深层嵌套
 * - Magic Number
 */

export enum SmellType {
  LongFunction = 'long-function',
  TooManyParameters = 'too-many-parameters',
  DeepNesting = 'deep-nesting',
  MagicNumber = 'magic-number',
  DuplicateCode = 'duplicate-code',
}

export enum SmellSeverity {
  Info = 'info',
  Warning = 'warning',
  Error = 'error',
}

export interface CodeSmell {
  type: SmellType;
  severity: SmellSeverity;
  line: number;
  description: string;
}

export interface CodeSmellDetectorOptions {
  maxFunctionLines?: number;
  maxParameters?: number;
  maxNestingDepth?: number;
}

export class CodeSmellDetector {
  private maxFunctionLines: number;
  private maxParameters: number;
  private maxNestingDepth: number;

  constructor(options: CodeSmellDetectorOptions = {}) {
    this.maxFunctionLines = options.maxFunctionLines ?? 50;
    this.maxParameters = options.maxParameters ?? 5;
    this.maxNestingDepth = options.maxNestingDepth ?? 3;
  }

  detect(code: string): CodeSmell[] {
    const smells: CodeSmell[] = [];
    const lines = code.split('\n');

    smells.push(...this.detectLongFunction(lines));
    smells.push(...this.detectTooManyParameters(lines));
    smells.push(...this.detectDeepNesting(lines));
    smells.push(...this.detectMagicNumbers(lines));

    return smells;
  }

  private detectLongFunction(lines: string[]): CodeSmell[] {
    const smells: CodeSmell[] = [];
    let inFunction = false;
    let functionStart = 0;
    let braceDepth = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.match(/function\s+\w+\s*\(/)) {
        inFunction = true;
        functionStart = i + 1;
        braceDepth = 0;
      }
      if (inFunction) {
        braceDepth += (line.match(/\{/g) || []).length;
        braceDepth -= (line.match(/\}/g) || []).length;
        if (braceDepth <= 0 && inFunction) {
          const fnLines = i - functionStart + 1;
          if (fnLines > this.maxFunctionLines) {
            smells.push({
              type: SmellType.LongFunction,
              severity: SmellSeverity.Warning,
              line: functionStart,
              description: `Function is ${fnLines} lines long (max ${this.maxFunctionLines})`,
            });
          }
          inFunction = false;
        }
      }
    }
    return smells;
  }

  private detectTooManyParameters(lines: string[]): CodeSmell[] {
    const smells: CodeSmell[] = [];
    for (let i = 0; i < lines.length; i++) {
      const match = lines[i].match(/function\s+\w+\s*\(([^)]*)\)/);
      if (match) {
        const params = match[1].trim();
        if (params.length === 0) continue;
        const paramCount = params.split(',').length;
        if (paramCount > this.maxParameters) {
          smells.push({
            type: SmellType.TooManyParameters,
            severity: SmellSeverity.Warning,
            line: i + 1,
            description: `Function has ${paramCount} parameters (max ${this.maxParameters})`,
          });
        }
      }
    }
    return smells;
  }

  private detectDeepNesting(lines: string[]): CodeSmell[] {
    const smells: CodeSmell[] = [];
    let depth = 0;
    let reported = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const opens = (line.match(/\{/g) || []).length;
      const closes = (line.match(/\}/g) || []).length;
      depth += opens - closes;
      if (depth > this.maxNestingDepth && !reported) {
        smells.push({
          type: SmellType.DeepNesting,
          severity: SmellSeverity.Warning,
          line: i + 1,
          description: `Nesting depth ${depth} exceeds max ${this.maxNestingDepth}`,
        });
        reported = true;
      }
      if (depth <= this.maxNestingDepth) reported = false;
    }
    return smells;
  }

  private detectMagicNumbers(lines: string[]): CodeSmell[] {
    const smells: CodeSmell[] = [];
    // Detect numbers > 9 that aren't 0 or 1
    const magicPattern = /\b([2-9]\d+|\d{3,})\b/g;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      // Skip comments and string literals (simplified)
      if (line.trim().startsWith('//') || line.trim().startsWith('*')) continue;
      const match = line.match(magicPattern);
      if (match) {
        smells.push({
          type: SmellType.MagicNumber,
          severity: SmellSeverity.Info,
          line: i + 1,
          description: `Magic number(s) found: ${match.join(', ')}`,
        });
      }
    }
    return smells;
  }

  filterBySeverity(smells: CodeSmell[], severity: SmellSeverity): CodeSmell[] {
    return smells.filter(s => s.severity === severity);
  }

  countByType(smells: CodeSmell[]): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const smell of smells) {
      counts[smell.type] = (counts[smell.type] ?? 0) + 1;
    }
    return counts;
  }
}
