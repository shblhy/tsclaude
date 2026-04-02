/**
 * 第1层：基础设施层 - Token 估算工具
 *
 * 对应 Claude Code 的 src/services/tokenEstimation.ts
 *
 * 核心职责：
 * - 本地快速估算 token 数量（不调用 API）
 * - 根据文件类型调整估算比率（JSON 更密集）
 * - 估算消息内容的 token 数（支持多种 content block 类型）
 */

/**
 * 粗略估算字符串的 token 数
 * @param content 文本内容
 * @param bytesPerToken 每 token 对应的字符数，默认 4
 */
export function roughTokenCount(
  content: string,
  bytesPerToken: number = 4,
): number {
  return Math.round(content.length / bytesPerToken);
}

/**
 * 根据文件扩展名返回 bytes-per-token 比率
 * JSON 类文件有大量单字符 token（{, }, :, ",）, 密度约为 2
 */
export function bytesPerTokenForFileType(fileExtension: string): number {
  switch (fileExtension) {
    case 'json':
    case 'jsonl':
    case 'jsonc':
      return 2;
    default:
      return 4;
  }
}

/**
 * 按文件类型估算 token 数
 */
export function roughTokenCountForFileType(
  content: string,
  fileExtension: string,
): number {
  return roughTokenCount(content, bytesPerTokenForFileType(fileExtension));
}

/** Content block 类型定义 */
interface ContentBlock {
  type: string;
  text?: string;
  thinking?: string;
  data?: string;
  name?: string;
  input?: unknown;
  content?: string | ContentBlock[];
}

/**
 * 估算消息内容的 token 数
 * 支持 string / ContentBlock[] / undefined
 */
export function estimateContentTokens(
  content: string | ContentBlock[] | undefined | null,
): number {
  if (!content) return 0;
  if (typeof content === 'string') return roughTokenCount(content);

  let total = 0;
  for (const block of content) {
    total += estimateBlockTokens(block);
  }
  return total;
}

function estimateBlockTokens(block: ContentBlock): number {
  switch (block.type) {
    case 'text':
      return roughTokenCount(block.text ?? '');
    case 'thinking':
      return roughTokenCount(block.thinking ?? '');
    case 'redacted_thinking':
      return roughTokenCount(block.data ?? '');
    case 'tool_use':
      return roughTokenCount(
        (block.name ?? '') + JSON.stringify(block.input ?? {}),
      );
    case 'tool_result':
      return estimateContentTokens(block.content);
    case 'image':
    case 'document':
      return 2000; // 固定估算值，同 Claude Code
    default:
      return roughTokenCount(JSON.stringify(block));
  }
}
