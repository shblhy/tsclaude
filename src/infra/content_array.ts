/**
 * 第1层：基础设施层 - Content Array 操作工具
 *
 * 对应 Claude Code 的 contentArray.ts
 *
 * 核心职责：
 * - 在 content 数组中 tool_result 块后插入新块
 * - 确保数组不以非文本块结尾（某些 API 要求）
 */

/**
 * 在 content 数组中最后一个 tool_result 块后插入新块
 * 直接修改传入的数组
 *
 * 规则：
 * - 有 tool_result：在最后一个之后插入
 * - 无 tool_result：在倒数第二个位置插入
 * - 如果插入后新块成为末尾元素，追加一个文本延续块
 */
export function insertBlockAfterToolResults(
  content: unknown[],
  block: unknown,
): void {
  let lastToolResultIndex = -1;
  for (let i = 0; i < content.length; i++) {
    const item = content[i];
    if (
      item &&
      typeof item === 'object' &&
      'type' in item &&
      (item as { type: string }).type === 'tool_result'
    ) {
      lastToolResultIndex = i;
    }
  }

  if (lastToolResultIndex >= 0) {
    const insertPos = lastToolResultIndex + 1;
    content.splice(insertPos, 0, block);
    // 如果插入的块成为末尾元素，追加文本延续块
    if (insertPos === content.length - 1) {
      content.push({ type: 'text', text: '.' });
    }
  } else {
    // 无 tool_result 块 — 在倒数第二位插入
    const insertIndex = Math.max(0, content.length - 1);
    content.splice(insertIndex, 0, block);
  }
}
