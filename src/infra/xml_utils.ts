/**
 * 第1层：基础设施层 - XML/HTML 转义工具
 *
 * 对应 Claude Code 的 xml.ts
 *
 * 核心职责：
 * - 转义 XML/HTML 特殊字符，防止注入攻击
 * - escapeXml：用于标签内文本内容（<tag>${这里}</tag>）
 * - escapeXmlAttr：用于属性值（<tag attr="${这里}">）
 */

/**
 * 转义 XML/HTML 特殊字符（用于标签间文本内容）
 * 转义 & < >，不转义引号
 */
export function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * 转义 XML/HTML 特殊字符（用于属性值）
 * 在 escapeXml 基础上额外转义双引号和单引号
 */
export function escapeXmlAttr(s: string): string {
  return escapeXml(s).replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}
