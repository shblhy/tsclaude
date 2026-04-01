/**
 * 第4层：工具层 - 文件写入工具
 *
 * 对应 Claude Code 的 src/tools/WriteTool/
 * 写操作工具，执行前需要权限检查
 * 支持创建新文件和覆盖已有文件
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import type { Tool, ToolResult } from './base.js';

export class WriteTool implements Tool {
  readonly name = 'Write';
  readonly description = '将内容写入指定文件。如果文件已存在则覆盖，不存在则创建（含父目录）';
  readonly inputSchema = {
    type: 'object',
    properties: {
      file_path: { type: 'string', description: '文件的绝对路径' },
      content:   { type: 'string', description: '要写入的文件内容' },
    },
    required: ['file_path', 'content'],
  };

  isReadOnly(): boolean { return false; }
  isConcurrencySafe(): boolean { return true; }

  execute(input: Record<string, unknown>): ToolResult {
    const filePath = input['file_path'] as string;
    const content  = input['content'] as string;

    if (!filePath) {
      return { content: '错误: file_path 不能为空', isError: true };
    }
    if (content === undefined || content === null) {
      return { content: '错误: content 不能为空', isError: true };
    }

    try {
      // 确保父目录存在
      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const existed = fs.existsSync(filePath);
      fs.writeFileSync(filePath, content, 'utf-8');

      const lines = content.split('\n').length;
      const bytes = Buffer.byteLength(content, 'utf-8');
      const verb  = existed ? '已覆盖' : '已创建';
      return {
        content: `${verb} ${filePath}（${lines} 行, ${bytes} 字节）`,
        isError: false,
      };
    } catch (e: any) {
      return { content: `写入失败: ${e.message}`, isError: true };
    }
  }
}
