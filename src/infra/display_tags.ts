/**
 * 第1层：基础设施层 - DisplayTags 清理与 BOM 剥离
 *
 * 对应 Claude Code 的 displayTags.ts + jsonRead.ts
 *
 * 核心职责：
 * - stripDisplayTags: 清理 XML 标签块用于 UI 标题显示
 * - stripDisplayTagsAllowEmpty: 同上，允许返回空字符串
 * - stripIdeContextTags: 仅清理 IDE 注入的上下文标签
 * - stripBOM: 剥离 UTF-8 BOM（PowerShell 5.x 兼容）
 */

const UTF8_BOM = '\uFEFF';

/**
 * 剥离 UTF-8 BOM
 * PowerShell 5.x 默认写 UTF-8 with BOM，需在读取时剥离
 */
export function stripBOM(content: string): string {
  return content.startsWith(UTF8_BOM) ? content.slice(1) : content;
}

/**
 * 匹配小写 XML 标签块（带可选属性，多行内容）
 * 只匹配小写标签名，保留 JSX/HTML 大写组件
 */
const XML_TAG_BLOCK_PATTERN = /<([a-z][\w-]*)(?:\s[^>]*)?>[\s\S]*?<\/\1>\n?/g;

/**
 * 清理 XML 标签块用于 UI 标题
 * 如果清理后为空，返回原始文本
 */
export function stripDisplayTags(text: string): string {
  const result = text.replace(XML_TAG_BLOCK_PATTERN, '').trim();
  return result || text;
}

/**
 * 同 stripDisplayTags，但允许返回空字符串
 * 用于检测纯命令提示（如 /clear）
 */
export function stripDisplayTagsAllowEmpty(text: string): string {
  return text.replace(XML_TAG_BLOCK_PATTERN, '').trim();
}

const IDE_CONTEXT_TAGS_PATTERN =
  /<(ide_opened_file|ide_selection)(?:\s[^>]*)?>[\s\S]*?<\/\1>\n?/g;

/**
 * 仅清理 IDE 注入的上下文标签（ide_opened_file, ide_selection）
 * 保留用户输入的其他内容
 */
export function stripIdeContextTags(text: string): string {
  return text.replace(IDE_CONTEXT_TAGS_PATTERN, '').trim();
}
