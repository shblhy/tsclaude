/**
 * 第1层：基础设施层 - Bash 输出处理 + Axios 错误分类
 *
 * 对应 Claude Code 的：
 * - BashTool/commentLabel.ts (extractBashCommentLabel)
 * - BashTool/utils.ts (stripEmptyLines, isImageOutput, parseDataUri)
 * - errors.ts (classifyAxiosError)
 *
 * 核心职责：
 * - 从 bash 命令首行提取注释标签
 * - 去除首尾空行（保留中间空行和缩进）
 * - 识别 base64 图片 data URI
 * - 解析 data URI（提取 mediaType 和 data）
 * - Axios 错误分类（auth/timeout/network/http/other）
 */

/**
 * 从 bash 命令的首行提取注释标签
 * 如果首行是 # 注释（非 shebang），返回去除 # 后的文本
 * 用于全屏模式下的工具调用标签显示
 */
export function extractBashCommentLabel(command: string): string | undefined {
  const nl = command.indexOf('\n');
  const firstLine = (nl === -1 ? command : command.slice(0, nl)).trim();
  if (!firstLine.startsWith('#') || firstLine.startsWith('#!')) return undefined;
  return firstLine.replace(/^#+\s*/, '') || undefined;
}

/**
 * 去除首尾的纯空白行
 * 与 trim() 不同：保留内容行内的空白和中间空行
 */
export function stripEmptyLines(content: string): string {
  const lines = content.split('\n');

  let startIndex = 0;
  while (startIndex < lines.length && lines[startIndex]?.trim() === '') {
    startIndex++;
  }

  let endIndex = lines.length - 1;
  while (endIndex >= 0 && lines[endIndex]?.trim() === '') {
    endIndex--;
  }

  if (startIndex > endIndex) {
    return '';
  }

  return lines.slice(startIndex, endIndex + 1).join('\n');
}

/**
 * 判断内容是否为 base64 编码的图片 data URI
 */
export function isImageOutput(content: string): boolean {
  return /^data:image\/[a-z0-9.+_-]+;base64,/i.test(content);
}

const DATA_URI_RE = /^data:([^;]+);base64,(.+)$/;

/**
 * 解析 data URI 为 mediaType 和 base64 数据
 * 输入会被 trim 后匹配
 */
export function parseDataUri(
  s: string,
): { mediaType: string; data: string } | null {
  const match = s.trim().match(DATA_URI_RE);
  if (!match || !match[1] || !match[2]) return null;
  return { mediaType: match[1], data: match[2] };
}

// ── Axios 错误分类 ──

export type AxiosErrorKind =
  | 'auth'    // 401/403
  | 'timeout' // ECONNABORTED
  | 'network' // ECONNREFUSED/ENOTFOUND
  | 'http'    // 其他 axios 错误（可能有 status）
  | 'other';  // 非 axios 错误

/**
 * 将 axios 捕获的错误分类为几种类型
 * 通过 .isAxiosError 标记判断（与 axios.isAxiosError() 相同）
 * 保持模块无依赖
 */
export function classifyAxiosError(e: unknown): {
  kind: AxiosErrorKind;
  status?: number;
  message: string;
} {
  const message = e instanceof Error ? e.message : String(e);
  if (
    !e ||
    typeof e !== 'object' ||
    !('isAxiosError' in e) ||
    !e.isAxiosError
  ) {
    return { kind: 'other', message };
  }
  const err = e as {
    response?: { status?: number };
    code?: string;
  };
  const status = err.response?.status;
  if (status === 401 || status === 403) return { kind: 'auth', status, message };
  if (err.code === 'ECONNABORTED') return { kind: 'timeout', status, message };
  if (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND') {
    return { kind: 'network', status, message };
  }
  return { kind: 'http', status, message };
}
