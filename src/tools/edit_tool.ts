/**
 * 第4层：工具层 - Edit 文件编辑工具
 *
 * 对应 Claude Code 的 src/tools/EditTool/
 * 写操作工具，执行前需要权限检查
 * 通过 old_string → new_string 精确替换实现文件编辑
 */
import * as fs from 'node:fs';
import type { Tool, ToolResult } from './base.js';

export class EditTool implements Tool {
  readonly name = 'Edit';
  readonly description = '通过精确字符串替换编辑文件。old_string 必须在文件中唯一匹配';
  readonly inputSchema = {
    type: 'object',
    properties: {
      file_path:   { type: 'string', description: '文件的绝对路径' },
      old_string:  { type: 'string', description: '要替换的原始文本' },
      new_string:  { type: 'string', description: '替换后的文本' },
      replace_all: { type: 'boolean', description: '是否替换所有匹配（默认 false）' },
    },
    required: ['file_path', 'old_string', 'new_string'],
  };

  isReadOnly(): boolean { return false; }
  isConcurrencySafe(): boolean { return true; }

  describeAction(input: Record<string, unknown>): string {
    const fp = String(input['file_path'] || '').split('/').slice(-2).join('/');
    const old = String(input['old_string'] || '').slice(0, 40).replace(/\n/g, '\\n');
    return `编辑 ${fp}（替换 "${old}..."）`;
  }

  execute(input: Record<string, unknown>): ToolResult {
    const filePath   = input['file_path'] as string;
    const oldString  = input['old_string'] as string;
    const newString  = input['new_string'] as string;
    const replaceAll = (input['replace_all'] as boolean) ?? false;

    if (!filePath) {
      return { content: '错误: file_path 不能为空', isError: true };
    }

    try {
      if (!fs.existsSync(filePath)) {
        return { content: `文件不存在: ${filePath}`, isError: true };
      }

      const content = fs.readFileSync(filePath, 'utf-8');

      if (oldString === newString) {
        return { content: '错误: old_string 和 new_string 相同', isError: true };
      }

      // 检查匹配次数
      const count = countOccurrences(content, oldString);
      if (count === 0) {
        return { content: '错误: old_string 在文件中未找到匹配', isError: true };
      }
      if (count > 1 && !replaceAll) {
        return {
          content: `错误: old_string 匹配了 ${count} 处，请提供更多上下文使其唯一，或设置 replace_all=true`,
          isError: true,
        };
      }

      // 执行替换
      let result: string;
      if (replaceAll) {
        result = content.split(oldString).join(newString);
      } else {
        const idx = content.indexOf(oldString);
        result = content.slice(0, idx) + newString + content.slice(idx + oldString.length);
      }

      fs.writeFileSync(filePath, result, 'utf-8');

      const replaced = replaceAll ? count : 1;
      return {
        content: `已编辑 ${filePath}（替换了 ${replaced} 处）`,
        isError: false,
      };
    } catch (e: any) {
      return { content: `编辑失败: ${e.message}`, isError: true };
    }
  }
}

function countOccurrences(text: string, search: string): number {
  let count = 0;
  let pos = 0;
  while ((pos = text.indexOf(search, pos)) !== -1) {
    count++;
    pos += search.length;
  }
  return count;
}
