/**
 * ErrorClassifier - 错误分类器
 *
 * 识别并分类各类运行时错误，判断错误是否可重试，
 * 统一提取错误消息文本。
 */
export enum ErrorCategory {
  Network = 'network',
  Timeout = 'timeout',
  Permission = 'permission',
  NotFound = 'not-found',
  Parse = 'parse',
  Unknown = 'unknown',
}

const NETWORK_PATTERNS = [/connection refused/i, /network/i, /ECONNREFUSED/i, /ECONNRESET/i];
const TIMEOUT_PATTERNS = [/timed? out/i, /ETIMEDOUT/i];
const PERMISSION_PATTERNS = [/permission denied/i, /EACCES/i, /unauthorized/i, /forbidden/i];
const NOT_FOUND_PATTERNS = [/not found/i, /ENOENT/i, /does not exist/i, /404/];
const PARSE_PATTERNS = [/unexpected token/i, /syntax error/i, /invalid json/i, /parse error/i];

export class ErrorClassifier {
  classify(err: unknown): ErrorCategory {
    const msg = this.getErrorMessage(err);
    const isSyntax = err instanceof SyntaxError;

    if (isSyntax || PARSE_PATTERNS.some(p => p.test(msg))) return ErrorCategory.Parse;
    if (TIMEOUT_PATTERNS.some(p => p.test(msg))) return ErrorCategory.Timeout;
    if (NETWORK_PATTERNS.some(p => p.test(msg))) return ErrorCategory.Network;
    if (PERMISSION_PATTERNS.some(p => p.test(msg))) return ErrorCategory.Permission;
    if (NOT_FOUND_PATTERNS.some(p => p.test(msg))) return ErrorCategory.NotFound;

    return ErrorCategory.Unknown;
  }

  isRetryable(category: ErrorCategory): boolean {
    return category === ErrorCategory.Network || category === ErrorCategory.Timeout;
  }

  getErrorMessage(err: unknown): string {
    if (err instanceof Error) return err.message;
    if (typeof err === 'string') return err;
    return String(err);
  }
}
