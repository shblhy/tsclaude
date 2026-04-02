/**
 * 第4层：工具层 - 文件读取工具
 *
 * 对应 Claude Code 的 src/tools/ReadTool/
 * 只读工具，不需要权限询问
 * 支持文本文件、图片文件（PNG/JPG/GIF/WebP）、Jupyter notebook（.ipynb）
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import type { Tool, ToolResult } from './base.js';
import { hasBinaryExtension, isBinaryContent } from '../infra/binary_detection.js';

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp']);
const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB

const MEDIA_TYPES: Record<string, string> = {
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif':  'image/gif',
  '.webp': 'image/webp',
};

/** 检测文件是否为支持的图片格式 */
export function isImageFile(filePath: string): boolean {
  const ext = path.extname(filePath).toLowerCase();
  return IMAGE_EXTENSIONS.has(ext);
}

/** 检测文件是否为 Jupyter notebook */
export function isNotebookFile(filePath: string): boolean {
  return path.extname(filePath).toLowerCase() === '.ipynb';
}

/** 获取图片的 MIME 类型 */
export function getMediaType(ext: string): string {
  return MEDIA_TYPES[ext.toLowerCase()] || 'application/octet-stream';
}

export class ReadTool implements Tool {
  readonly name = 'Read';
  readonly description = '读取文件内容。文本文件返回带行号的文本，图片（PNG/JPG/GIF/WebP）返回 base64，.ipynb 返回格式化的 cell 内容';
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

  execute(input: Record<string, unknown>): ToolResult & { contentBlocks?: any[] } {
    const filePath = input['file_path'] as string;
    const offset   = (input['offset'] as number) ?? 0;
    const limit    = (input['limit']  as number) ?? 200;

    // 图片文件：读取为 base64
    if (isImageFile(filePath)) {
      return this.readImage(filePath);
    }

    // Jupyter notebook：格式化 cell 内容
    if (isNotebookFile(filePath)) {
      return this.readNotebook(filePath);
    }

    // 二进制文件检测：按扩展名（不含已处理的图片/notebook）
    const ext = path.extname(filePath).toLowerCase();
    if (hasBinaryExtension(filePath) && !IMAGE_EXTENSIONS.has(ext)) {
      return {
        content: `无法读取二进制文件 ${path.basename(filePath)}（${ext}）。此文件类型不支持作为文本读取。`,
        isError: true,
      };
    }

    // 文本文件：原有逻辑
    try {
      const rawBuf = fs.readFileSync(filePath);
      // 内容级二进制检测（null 字节等）
      if (isBinaryContent(rawBuf)) {
        return {
          content: `文件 ${path.basename(filePath)} 包含二进制内容，无法作为文本读取。`,
          isError: true,
        };
      }
      const content = rawBuf.toString('utf-8');
      const lines   = content.split('\n').slice(offset, offset + limit);
      const result  = lines.map((l, i) => `${offset + i + 1}\t${l}`).join('\n');
      return { content: result, isError: false };
    } catch (e: any) {
      return { content: `读取失败: ${e.message}`, isError: true };
    }
  }

  private readImage(filePath: string): ToolResult & { contentBlocks?: any[] } {
    try {
      const stat = fs.statSync(filePath);
      if (stat.size > MAX_IMAGE_SIZE) {
        return {
          content: `图片文件过大（${(stat.size / 1024 / 1024).toFixed(1)}MB），超过 ${MAX_IMAGE_SIZE / 1024 / 1024}MB 限制`,
          isError: true,
        };
      }

      const data = fs.readFileSync(filePath);
      const base64 = data.toString('base64');
      const ext = path.extname(filePath).toLowerCase();
      const mediaType = getMediaType(ext);
      const sizeStr = stat.size < 1024
        ? `${stat.size} 字节`
        : `${(stat.size / 1024).toFixed(1)} KB`;

      return {
        content: `[图片文件: ${path.basename(filePath)}, ${sizeStr}, ${mediaType}, base64 编码]`,
        isError: false,
        contentBlocks: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: mediaType,
              data: base64,
            },
          },
          {
            type: 'text',
            text: `文件: ${path.basename(filePath)} (${sizeStr})`,
          },
        ],
      };
    } catch (e: any) {
      return { content: `读取图片失败: ${e.message}`, isError: true };
    }
  }

  private readNotebook(filePath: string): ToolResult {
    try {
      const raw = fs.readFileSync(filePath, 'utf-8');
      const nb = JSON.parse(raw);
      const cells: any[] = nb.cells ?? [];

      if (cells.length === 0) {
        return { content: '[空 notebook]', isError: false };
      }

      const parts: string[] = [];
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        const cellType = (cell.cell_type ?? 'unknown').charAt(0).toUpperCase() + (cell.cell_type ?? 'unknown').slice(1);
        const source = Array.isArray(cell.source) ? cell.source.join('') : String(cell.source ?? '');

        parts.push(`--- Cell ${i + 1} [${cellType}] ---`);
        parts.push(source);

        // Render outputs for code cells
        if (cell.cell_type === 'code' && Array.isArray(cell.outputs)) {
          for (const output of cell.outputs) {
            if (output.output_type === 'stream') {
              const text = Array.isArray(output.text) ? output.text.join('') : String(output.text ?? '');
              if (text) parts.push(`[Output]\n${text}`);
            } else if (output.output_type === 'execute_result') {
              const data = output.data ?? {};
              const text = Array.isArray(data['text/plain']) ? data['text/plain'].join('') : String(data['text/plain'] ?? '');
              if (text) parts.push(`[Output]\n${text}`);
            } else if (output.output_type === 'error') {
              const tb = Array.isArray(output.traceback) ? output.traceback.join('\n') : '';
              parts.push(`[Error: ${output.ename ?? 'Error'}]\n${tb || output.evalue || ''}`);
            }
          }
        }
      }

      return { content: parts.join('\n'), isError: false };
    } catch (e: any) {
      if (e instanceof SyntaxError) {
        return { content: `无效的 notebook 格式: ${e.message}`, isError: true };
      }
      return { content: `读取 notebook 失败: ${e.message}`, isError: true };
    }
  }
}
