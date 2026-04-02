/**
 * 第3层：业务逻辑层 - 错误恢复策略引擎
 *
 * 统一的错误分类和恢复策略：
 * - 错误分类（file_not_found, network, rate_limit, auth 等）
 * - 每类错误的恢复建议
 * - 是否可自动重试判断
 * - 用户友好的错误消息
 */

export type ErrorCategory =
  | 'file_not_found'
  | 'permission_denied'
  | 'rate_limit'
  | 'api_overload'
  | 'api_error'
  | 'network'
  | 'context_overflow'
  | 'auth_error'
  | 'syntax_error'
  | 'unknown';

export interface RecoverySuggestion {
  action: string;
  autoRetry: boolean;
  delayMs?: number;
}

export interface AnalysisResult {
  category: ErrorCategory;
  suggestions: RecoverySuggestion[];
  userMessage: string;
  retryable: boolean;
}

const RETRYABLE: Set<ErrorCategory> = new Set([
  'rate_limit', 'api_overload', 'api_error', 'network',
]);

const SUGGESTIONS: Record<ErrorCategory, RecoverySuggestion[]> = {
  file_not_found: [
    { action: '检查文件路径是否正确，使用 /find 搜索文件', autoRetry: false },
    { action: '确认工作目录是否正确（使用 /cd 切换）', autoRetry: false },
  ],
  permission_denied: [
    { action: '检查文件权限，使用 chmod 修改', autoRetry: false },
    { action: '确认是否有写入权限', autoRetry: false },
  ],
  rate_limit: [
    { action: '等待后自动重试', autoRetry: true, delayMs: 5000 },
    { action: '降低请求频率，减少工具调用', autoRetry: false },
  ],
  api_overload: [
    { action: '服务过载，等待后重试', autoRetry: true, delayMs: 10000 },
    { action: '切换到更轻量的模型（/model haiku）', autoRetry: false },
  ],
  api_error: [
    { action: '服务端错误，自动重试', autoRetry: true, delayMs: 3000 },
    { action: '检查 API 状态页面', autoRetry: false },
  ],
  network: [
    { action: '检查网络连接后自动重试', autoRetry: true, delayMs: 3000 },
    { action: '检查代理设置和 API 端点配置', autoRetry: false },
  ],
  context_overflow: [
    { action: '使用 /compact 压缩对话历史', autoRetry: false },
    { action: '使用 /summarize --replace 用摘要替换历史', autoRetry: false },
    { action: '使用 /clear 清空对话重新开始', autoRetry: false },
  ],
  auth_error: [
    { action: '检查 ANTHROPIC_API_KEY 环境变量是否正确', autoRetry: false },
    { action: '确认 API Key 未过期且有足够额度', autoRetry: false },
  ],
  syntax_error: [
    { action: '检查输入格式是否正确', autoRetry: false },
    { action: '检查 JSON/配置文件语法', autoRetry: false },
  ],
  unknown: [
    { action: '查看错误详情，使用 --verbose 获取更多信息', autoRetry: false },
    { action: '尝试重新执行操作', autoRetry: false },
  ],
};

const USER_MESSAGES: Record<ErrorCategory, string> = {
  file_not_found: '文件未找到。请检查路径是否正确。',
  permission_denied: '权限不足。请检查文件权限。',
  rate_limit: 'API 请求频率超限。正在等待后重试...',
  api_overload: 'API 服务过载。请稍后重试。',
  api_error: 'API 服务端错误。正在重试...',
  network: '网络连接失败。请检查网络连接。',
  context_overflow: '对话上下文过长。建议使用 /compact 压缩历史。',
  auth_error: '认证失败。请检查 API Key 配置。',
  syntax_error: '语法错误。请检查输入格式。',
  unknown: '发生未知错误。请查看详细信息。',
};

export class ErrorRecovery {
  /** 分类错误 */
  static classify(error: any): ErrorCategory {
    const msg = String(error?.message ?? error ?? '').toLowerCase();
    const status = error?.status || error?.statusCode;

    // HTTP 状态码
    if (status === 401 || status === 403) return 'auth_error';
    if (status === 429) return 'rate_limit';
    if (status === 529) return 'api_overload';
    if (status >= 500 && status < 600) return 'api_error';

    // 错误消息匹配
    if (msg.includes('enoent') || msg.includes('no such file')) return 'file_not_found';
    if (msg.includes('eacces') || msg.includes('permission denied')) return 'permission_denied';
    if (msg.includes('econnrefused') || msg.includes('econnreset') || msg.includes('etimedout') || msg.includes('enotfound')) return 'network';
    if (msg.includes('context') && (msg.includes('length') || msg.includes('exceeded') || msg.includes('overflow'))) return 'context_overflow';
    if (msg.includes('syntaxerror') || msg.includes('unexpected token')) return 'syntax_error';
    if (msg.includes('rate') && msg.includes('limit')) return 'rate_limit';
    if (msg.includes('unauthorized') || msg.includes('authentication')) return 'auth_error';

    return 'unknown';
  }

  /** 获取恢复建议 */
  static suggest(category: ErrorCategory): RecoverySuggestion[] {
    return SUGGESTIONS[category] ?? SUGGESTIONS.unknown;
  }

  /** 是否可自动重试 */
  static isRetryable(category: ErrorCategory): boolean {
    return RETRYABLE.has(category);
  }

  /** 完整分析：分类 + 建议 + 用户消息 */
  static analyze(error: any): AnalysisResult {
    const category = this.classify(error);
    return {
      category,
      suggestions: this.suggest(category),
      userMessage: USER_MESSAGES[category] ?? USER_MESSAGES.unknown,
      retryable: this.isRetryable(category),
    };
  }

  /** 格式化恢复信息 */
  static formatRecovery(result: AnalysisResult): string {
    const parts: string[] = [];
    parts.push(`错误类别: ${result.category}`);
    parts.push(result.userMessage);
    if (result.suggestions.length > 0) {
      parts.push('建议:');
      for (const s of result.suggestions) {
        const retry = s.autoRetry ? ' [自动重试]' : '';
        parts.push(`  - ${s.action}${retry}`);
      }
    }
    return parts.join('\n');
  }
}
