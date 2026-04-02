/**
 * 第3层：服务层 - API 错误分类器
 *
 * 对应 Claude Code 的 API 错误处理逻辑
 *
 * 核心职责：
 * - 根据 HTTP 状态码分类 API 错误
 * - 解析 retry-after 响应头
 * - 生成用户友好的错误消息和建议
 */

/** API 错误分类 */
export enum ApiErrorCategory {
  RATE_LIMIT = 'rate_limit',
  AUTH = 'auth',
  OVERLOADED = 'overloaded',
  INVALID_REQUEST = 'invalid_request',
  SERVER_ERROR = 'server_error',
  NETWORK = 'network',
  UNKNOWN = 'unknown',
}

/**
 * 根据 HTTP 状态码分类 API 错误
 */
export function classifyApiError(status: number | undefined): ApiErrorCategory {
  if (!status || status === 0) return ApiErrorCategory.NETWORK;

  if (status === 429) return ApiErrorCategory.RATE_LIMIT;
  if (status === 401 || status === 403) return ApiErrorCategory.AUTH;
  if (status === 529) return ApiErrorCategory.OVERLOADED;
  if (status === 400 || status === 422) return ApiErrorCategory.INVALID_REQUEST;
  if (status >= 500 && status < 600) return ApiErrorCategory.SERVER_ERROR;

  return ApiErrorCategory.UNKNOWN;
}

/**
 * 解析 retry-after 头，返回毫秒数
 * 支持：秒数（"30"）或 HTTP 日期格式
 */
export function getRetryAfterMs(value: string | undefined): number | null {
  if (!value || value.trim() === '') return null;

  // 尝试解析为数字（秒）
  const seconds = parseFloat(value);
  if (!isNaN(seconds) && isFinite(seconds) && seconds >= 0) {
    return Math.round(seconds * 1000);
  }

  // 尝试解析为 HTTP 日期
  const date = new Date(value);
  if (!isNaN(date.getTime())) {
    const ms = date.getTime() - Date.now();
    return ms > 0 ? ms : null;
  }

  return null;
}

interface FormatOptions {
  retryAfterMs?: number;
  detail?: string;
}

/**
 * 格式化 API 错误为用户友好消息
 */
export function formatApiError(
  category: ApiErrorCategory,
  options?: FormatOptions,
): string {
  const parts: string[] = [];

  switch (category) {
    case ApiErrorCategory.RATE_LIMIT:
      parts.push('API 限流：请求频率超出限制');
      if (options?.retryAfterMs) {
        const sec = Math.ceil(options.retryAfterMs / 1000);
        parts.push(`建议等待 ${sec} 秒后重试`);
      } else {
        parts.push('建议稍后重试，或使用 /effort low 降低消耗');
      }
      break;

    case ApiErrorCategory.AUTH:
      parts.push('API 认证失败：密钥无效或权限不足');
      parts.push('请检查 ANTHROPIC_API_KEY 环境变量');
      break;

    case ApiErrorCategory.OVERLOADED:
      parts.push('API 服务繁忙：服务器过载');
      parts.push('建议稍后重试');
      break;

    case ApiErrorCategory.INVALID_REQUEST:
      parts.push('API 请求无效');
      parts.push('可能是消息过长，尝试 /compact 压缩对话');
      break;

    case ApiErrorCategory.SERVER_ERROR:
      parts.push('API 服务器错误');
      parts.push('建议稍后重试');
      break;

    case ApiErrorCategory.NETWORK:
      parts.push('网络连接失败：无法连接到 API');
      parts.push('请检查网络连接和代理设置');
      break;

    case ApiErrorCategory.UNKNOWN:
      parts.push('未知 API 错误');
      break;
  }

  if (options?.detail) {
    parts.push(`详情: ${options.detail}`);
  }

  return parts.join('\n');
}
