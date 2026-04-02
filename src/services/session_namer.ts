/**
 * 会话自动命名服务
 *
 * 对应 Claude Code 的 utils/sessionTitle.ts（本地规则版本，无需 API 调用）
 *
 * 功能：
 * 1. 从首条用户消息提取简短标题（3-7 词）
 * 2. 去除代码块、命令前缀等干扰内容
 * 3. 过滤英文停用词，保留关键词
 * 4. 中英文混合消息均能处理
 * 5. 支持 maxWords / maxLength 选项
 *
 * 设计原则：纯本地、零延迟、零 API 调用
 */

export interface SessionNamingOptions {
  /** 最大词数（英文按空格分割，默认 7） */
  maxWords?: number;
  /** 最大字符数（默认 60） */
  maxLength?: number;
}

/** 英文停用词列表 */
const STOP_WORDS = new Set([
  'a', 'an', 'the', 'in', 'on', 'at', 'to', 'for', 'of', 'and', 'or', 'but',
  'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had',
  'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might',
  'can', 'this', 'that', 'these', 'those', 'it', 'its', 'i', 'me', 'my',
  'you', 'your', 'we', 'our', 'he', 'she', 'they', 'their', 'him', 'her',
  'please', 'help', 'need', 'want', 'like', 'just', 'also', 'some', 'all',
  'get', 'make', 'use', 'with', 'from', 'by', 'up', 'out', 'as', 'into',
  'how', 'what', 'when', 'where', 'why', 'which', 'who', 'about', 'more',
  'so', 'then', 'than', 'if', 'not', 'no', 'very', 'too', 'much', 'any',
  'give', 'let', 'me', 'see', 'look', 'show', 'try',
]);

/**
 * 从文本提取关键词（过滤停用词，返回小写数组）
 */
export function extractKeywords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 2 && !STOP_WORDS.has(w));
}

/**
 * 将文本截断为指定词数（保留前 N 个词）
 */
export function truncateToWords(text: string, maxWords: number): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return text.trim();
  return words.slice(0, maxWords).join(' ');
}

/**
 * 判断文本是否以中文字符为主（超过 30% 是中文）
 */
function isMostlyChinese(text: string): boolean {
  const chineseChars = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  const totalChars = text.replace(/\s/g, '').length;
  return totalChars > 0 && chineseChars / totalChars > 0.3;
}

/**
 * 清理消息文本：
 * - 去除 markdown 代码块
 * - 去除 / 开头的命令前缀
 * - 去除多余空白
 */
function cleanMessage(text: string): string {
  return text
    // 去除代码块（```...```）
    .replace(/```[\s\S]*?```/g, ' ')
    // 去除行内代码（`...`）
    .replace(/`[^`]*`/g, ' ')
    // 去除 URL
    .replace(/https?:\/\/\S+/g, ' ')
    // 去除 / 命令前缀（如 /help xxx）
    .replace(/^\/\w+\s*/m, '')
    // 合并多余空白
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * 首字母大写（仅第一个字符）
 */
function capitalizeFirst(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * 生成会话标题（本地规则版）
 *
 * @param firstMessage 首条用户消息文本
 * @param options 命名选项
 * @returns 简短标题字符串，或 null（输入为空时）
 */
export function generateSessionTitle(
  firstMessage: string,
  options: SessionNamingOptions = {},
): string | null {
  const { maxWords = 7, maxLength = 60 } = options;

  const cleaned = cleanMessage(firstMessage);
  if (!cleaned) return null;

  let title: string;

  if (isMostlyChinese(cleaned)) {
    // 中文：直接截取前 maxLength 字符
    title = cleaned.slice(0, maxLength);
    // 在标点处截断，避免断词
    const punct = title.search(/[。！？，、；：]/);
    if (punct > 4 && punct < title.length) {
      title = title.slice(0, punct);
    }
  } else {
    // 英文：截取前 maxWords 个词
    title = truncateToWords(cleaned, maxWords);
  }

  // 应用 maxLength 限制
  if (title.length > maxLength) {
    title = title.slice(0, maxLength).trim();
    // 避免截断在单词中间（英文）
    const lastSpace = title.lastIndexOf(' ');
    if (lastSpace > maxLength * 0.5) {
      title = title.slice(0, lastSpace);
    }
  }

  title = capitalizeFirst(title.trim());
  return title || null;
}
