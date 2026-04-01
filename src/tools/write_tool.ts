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

  /** 权限描述：显示操作类型和内容预览 */
  describeAction(input: Record<string, unknown>): string {
    const filePath = input['file_path'] as string;
    const content  = input['content'] as string;
    const contentLines = (content || '').split('\n');
    const newLines = contentLines.length;

    if (!filePath) return 'Write: 无效路径';

    // 内容预览（前 5 行）
    const preview = contentLines.slice(0, 5).map(l => `  ${l}`).join('\n');
    const ellipsis = newLines > 5 ? `\n  ... (共 ${newLines} 行)` : '';

    if (!fs.existsSync(filePath)) {
      return `创建新文件 ${filePath}（${newLines} 行）\n${preview}${ellipsis}`;
    }

    // 文件已存在：计算 diff 摘要
    try {
      const oldContent = fs.readFileSync(filePath, 'utf-8');
      const oldLinesArr = oldContent.split('\n');
      const added = contentLines.filter(l => !oldLinesArr.includes(l)).length;
      const removed = oldLinesArr.filter(l => !contentLines.includes(l)).length;
      return `覆盖 ${filePath}（+${added} -${removed} 行，共 ${newLines} 行）\n${preview}${ellipsis}`;
    } catch {
      return `覆盖 ${filePath}（${newLines} 行）\n${preview}${ellipsis}`;
    }
  }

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
