/**
 * 第3层：业务逻辑层 - API 参数验证
 *
 * 验证 temperature, top_p, max_tokens, thinking budget 等 API 参数。
 * 包括范围检查、类型检查、互斥规则（如 thinking + temperature > 0 冲突）。
 */

export interface ValidationResult {
  ok: boolean;
  error: string;
}

export interface ApiParams {
  temperature?: number;
  topP?: number;
  maxTokens?: number;
  thinkingBudget?: number;
}

const MAX_TOKENS_LIMIT = 128000;
const MAX_THINKING_BUDGET = 128000;

function ok(): ValidationResult {
  return { ok: true, error: '' };
}

function err(message: string): ValidationResult {
  return { ok: false, error: message };
}

function isValidNumber(v: unknown): v is number {
  return typeof v === 'number' && !Number.isNaN(v) && Number.isFinite(v);
}

/** 验证 temperature: 0~1 的浮点数 */
export function validateTemperature(value: number | undefined): ValidationResult {
  if (value === undefined) return ok();
  if (!isValidNumber(value)) return err('temperature 必须是有效数字');
  if (value < 0 || value > 1) return err('temperature 必须在 0~1 之间');
  return ok();
}

/** 验证 top_p: 0~1 的浮点数 */
export function validateTopP(value: number | undefined): ValidationResult {
  if (value === undefined) return ok();
  if (!isValidNumber(value)) return err('top_p 必须是有效数字');
  if (value < 0 || value > 1) return err('top_p 必须在 0~1 之间');
  return ok();
}

/** 验证 max_tokens: 1~128000 的正整数 */
export function validateMaxTokens(value: number | undefined): ValidationResult {
  if (value === undefined) return ok();
  if (!isValidNumber(value)) return err('max_tokens 必须是有效数字');
  if (!Number.isInteger(value)) return err('max_tokens 必须是整数');
  if (value < 1) return err('max_tokens 必须是正整数（≥1）');
  if (value > MAX_TOKENS_LIMIT) return err(`max_tokens 不能超过 ${MAX_TOKENS_LIMIT}`);
  return ok();
}

/** 验证 thinking budget: 1~128000 的正整数 */
export function validateThinkingBudget(value: number | undefined): ValidationResult {
  if (value === undefined) return ok();
  if (!isValidNumber(value)) return err('thinking budget 必须是有效数字');
  if (!Number.isInteger(value)) return err('thinking budget 必须是整数');
  if (value < 1) return err('thinking budget 必须是正整数（≥1）');
  if (value > MAX_THINKING_BUDGET) return err(`thinking budget 不能超过 ${MAX_THINKING_BUDGET}`);
  return ok();
}

/** 组合验证所有 API 参数 + 互斥规则 */
export function validateApiParams(params: ApiParams): ValidationResult {
  const checks = [
    validateTemperature(params.temperature),
    validateTopP(params.topP),
    validateMaxTokens(params.maxTokens),
    validateThinkingBudget(params.thinkingBudget),
  ];

  for (const check of checks) {
    if (!check.ok) return check;
  }

  // 互斥规则：thinking 模式下 temperature 必须为 0 或未设置
  if (params.thinkingBudget !== undefined && params.temperature !== undefined && params.temperature > 0) {
    return err('启用 thinking 时 temperature 必须为 0（或不设置），当前 temperature=' + params.temperature);
  }

  return ok();
}

/** 从字符串解析数字参数（用于 /set 命令） */
export function parseNumberParam(input: string | undefined): { ok: true; value: number | undefined } | { ok: false; error: string } {
  if (input === undefined) return { ok: true, value: undefined };
  if (input.trim() === '') return { ok: false, error: '不能为空字符串' };
  const num = Number(input);
  if (Number.isNaN(num)) return { ok: false, error: `"${input}" 不是有效数字` };
  return { ok: true, value: num };
}
