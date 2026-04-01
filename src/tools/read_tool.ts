/**
 * 第4层：工具层 - 文件读取工具
 *
 * 对应 Claude Code 的 src/tools/ReadTool/
 * 只读工具，不需要权限询问
 */
import * as fs from 'node:fs';
import type { Tool, ToolResult } from './base.js';

export class ReadTool implements Tool {
  readonly name = 'Read';
  readonly description = '读取文件内容，返回带行号的文本';
  readonly inputSchema = {
    type: 'object',
    properties: {
      file_path: { type: 'string', description: '文件的绝对或相对路径' },
      offset: { type: 'number', description: '从第几行开始读（从0计）' },
      limit:  { type: 'number', description: '最多读取的行数，默认200' },
    },
    required: ['file_path'],
  };

  isReadOnly(): boolean { return true; }
  isConcurrencySafe(): boolean { return true; }

  execute(input: Record<string, unknown>): ToolResult {
    const filePath = input['file_path'] as string;
    const offset   = (input['offset'] as number) ?? 0;
    const limit    = (input['limit']  as number) ?? 200;

    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      const lines   = content.split('\n').slice(offset, offset + limit);
      const result  = lines.map((l, i) => `${offset + i + 1}\t${l}`).join('\n');
      return { content: result, isError: false };
    } catch (e: any) {
      return { content: `读取失败: ${e.message}`, isError: true };
    }
  }
}
