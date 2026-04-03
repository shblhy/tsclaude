/**
 * CliArgumentValidator
 *
 * 对应 Claude Code 的命令行参数验证器
 * 验证 --model / --permission-mode / --max-turns / --output-format 等 flag
 */

export enum ValidationErrorCode {
  INVALID_MODEL = 'INVALID_MODEL',
  INVALID_PERMISSION_MODE = 'INVALID_PERMISSION_MODE',
  INVALID_MAX_TURNS = 'INVALID_MAX_TURNS',
  INVALID_OUTPUT_FORMAT = 'INVALID_OUTPUT_FORMAT',
}

export interface ValidationError {
  code: ValidationErrorCode;
  field: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

export interface CliArgs {
  model?: string;
  permissionMode?: string;
  maxTurns?: number;
  outputFormat?: string;
}

const VALID_PERMISSION_MODES = new Set([
  'default',
  'acceptEdits',
  'plan',
  'bypassPermissions',
  'dontAsk',
  'auto',
]);

const VALID_OUTPUT_FORMATS = new Set(['text', 'json', 'stream-json']);

const MODEL_ALIASES: Record<string, string> = {
  sonnet: 'claude-sonnet-4-5',
  opus: 'claude-opus-4-5',
  haiku: 'claude-haiku-3-5',
};

// Model alias names (short aliases count as valid)
const VALID_MODEL_ALIASES = new Set(Object.keys(MODEL_ALIASES));

export class CliArgumentValidator {
  validate(args: CliArgs): ValidationResult {
    const errors: ValidationError[] = [];

    if (args.model !== undefined) {
      const modelErr = this.validateModel(args.model);
      if (modelErr) errors.push(modelErr);
    }

    if (args.permissionMode !== undefined) {
      if (!VALID_PERMISSION_MODES.has(args.permissionMode)) {
        errors.push({
          code: ValidationErrorCode.INVALID_PERMISSION_MODE,
          field: 'permissionMode',
          message: `Unknown permission mode "${args.permissionMode}". Valid: ${[...VALID_PERMISSION_MODES].join(', ')}`,
        });
      }
    }

    if (args.maxTurns !== undefined) {
      if (!Number.isInteger(args.maxTurns) || args.maxTurns < 1) {
        errors.push({
          code: ValidationErrorCode.INVALID_MAX_TURNS,
          field: 'maxTurns',
          message: `maxTurns must be a positive integer, got ${args.maxTurns}`,
        });
      }
    }

    if (args.outputFormat !== undefined) {
      if (!VALID_OUTPUT_FORMATS.has(args.outputFormat)) {
        errors.push({
          code: ValidationErrorCode.INVALID_OUTPUT_FORMAT,
          field: 'outputFormat',
          message: `Unknown output format "${args.outputFormat}". Valid: ${[...VALID_OUTPUT_FORMATS].join(', ')}`,
        });
      }
    }

    return { valid: errors.length === 0, errors };
  }

  private validateModel(model: string): ValidationError | null {
    if (!model || model.includes(' ')) {
      return {
        code: ValidationErrorCode.INVALID_MODEL,
        field: 'model',
        message: `Invalid model name "${model}". Must be non-empty and contain no spaces.`,
      };
    }
    return null;
  }

  /** 将短别名展开为完整 model ID；未知时原样返回 */
  normalizeModel(model: string): string {
    return MODEL_ALIASES[model] ?? model;
  }

  /** 判断参数字符串是否为 version flag */
  static isVersionFlag(arg: string): boolean {
    return arg === '--version' || arg === '-v';
  }
}
