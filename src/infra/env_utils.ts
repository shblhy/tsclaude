/**
 * 第1层：基础设施层 - 环境变量工具与 AbortSignal 组合器
 *
 * 对应 Claude Code 的 envUtils.ts + envValidation.ts + combinedAbortSignal.ts
 *
 * 核心职责：
 * - 环境变量布尔值解析（isEnvTruthy/isEnvDefinedFalsy）
 * - 整数环境变量验证（带边界检查和默认值）
 * - AbortSignal 组合器（合并多个信号 + 超时）
 */

/**
 * 判断环境变量值是否为 "真"
 * 识别：1, true, yes, on（大小写不敏感）
 */
export function isEnvTruthy(envVar: string | boolean | undefined): boolean {
  if (!envVar) return false;
  if (typeof envVar === 'boolean') return envVar;
  const normalized = envVar.toLowerCase().trim();
  return ['1', 'true', 'yes', 'on'].includes(normalized);
}

/**
 * 判断环境变量值是否被明确设置为 "假"
 * 识别：0, false, no, off（大小写不敏感）
 * undefined 和空字符串返回 false（未定义 ≠ 定义为假）
 */
export function isEnvDefinedFalsy(envVar: string | boolean | undefined): boolean {
  if (envVar === undefined) return false;
  if (typeof envVar === 'boolean') return !envVar;
  if (!envVar) return false;
  const normalized = envVar.toLowerCase().trim();
  return ['0', 'false', 'no', 'off'].includes(normalized);
}

export interface EnvVarValidationResult {
  effective: number;
  status: 'valid' | 'capped' | 'invalid';
  message?: string;
}

/**
 * 验证整数环境变量（带边界检查）
 * - 未设置或空：使用默认值
 * - 非正整数：使用默认值，标记 invalid
 * - 超出上限：裁剪到上限，标记 capped
 * - 正常范围内：使用解析值
 */
export function validateBoundedIntEnvVar(
  name: string,
  value: string | undefined,
  defaultValue: number,
  upperLimit: number,
): EnvVarValidationResult {
  if (!value) {
    return { effective: defaultValue, status: 'valid' };
  }

  const parsed = parseInt(value, 10);
  if (isNaN(parsed) || parsed <= 0) {
    return {
      effective: defaultValue,
      status: 'invalid',
      message: `Invalid value "${value}" (using default: ${defaultValue})`,
    };
  }

  if (parsed > upperLimit) {
    return {
      effective: upperLimit,
      status: 'capped',
      message: `Capped from ${parsed} to ${upperLimit}`,
    };
  }

  return { effective: parsed, status: 'valid' };
}

/**
 * 创建组合的 AbortSignal
 *
 * 当以下任一条件满足时触发 abort：
 * - 主信号 abort
 * - 可选的第二信号 abort
 * - 可选的超时到期
 *
 * 返回 cleanup 函数移除事件监听和清除 timer，防止内存泄漏。
 */
export function createCombinedAbortSignal(
  signal: AbortSignal | undefined,
  opts?: { signalB?: AbortSignal; timeoutMs?: number },
): { signal: AbortSignal; cleanup: () => void } {
  const { signalB, timeoutMs } = opts ?? {};
  const combined = new AbortController();

  // 如果任一信号已中止，立即中止
  if (signal?.aborted || signalB?.aborted) {
    combined.abort();
    return { signal: combined.signal, cleanup: () => {} };
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  const abortCombined = () => {
    if (timer !== undefined) clearTimeout(timer);
    combined.abort();
  };

  if (timeoutMs !== undefined) {
    timer = setTimeout(abortCombined, timeoutMs);
    if (typeof timer === 'object') timer.unref?.();
  }

  signal?.addEventListener('abort', abortCombined);
  signalB?.addEventListener('abort', abortCombined);

  const cleanup = () => {
    if (timer !== undefined) clearTimeout(timer);
    signal?.removeEventListener('abort', abortCombined);
    signalB?.removeEventListener('abort', abortCombined);
  };

  return { signal: combined.signal, cleanup };
}
