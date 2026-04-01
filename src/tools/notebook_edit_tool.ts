/**
 * 第4层：工具层 - NotebookEdit 工具
 *
 * 对应 Claude Code 的 src/tools/NotebookEditTool/
 * 编辑 Jupyter .ipynb 文件中的 cell
 * 支持 replace（替换）、insert（插入）、delete（删除）
 */
import * as fs from 'node:fs';
import type { Tool, ToolResult } from './base.js';

interface NotebookCell {
  cell_type: 'code' | 'markdown' | 'raw';
  source: string[];
  metadata: Record<string, unknown>;
  outputs?: unknown[];
  execution_count?: number | null;
  id?: string;
}

interface Notebook {
  cells: NotebookCell[];
  metadata: Record<string, unknown>;
  nbformat: number;
  nbformat_minor: number;
}

export class NotebookEditTool implements Tool {
  readonly name = 'NotebookEdit';
  readonly description = '编辑 Jupyter notebook (.ipynb) 文件中的 cell';
  readonly inputSchema = {
    type: 'object',
    properties: {
      notebook_path: { type: 'string', description: '.ipynb 文件的绝对路径' },
      cell_number:   { type: 'number', description: 'cell 索引（从 0 开始）' },
      new_source:    { type: 'string', description: 'cell 的新内容' },
      cell_type:     { type: 'string', description: 'cell 类型：code 或 markdown' },
      edit_mode:     { type: 'string', description: '编辑模式：replace（默认）/ insert / delete' },
    },
    required: ['notebook_path', 'new_source'],
  };

  isReadOnly(): boolean { return false; }
  isConcurrencySafe(): boolean { return true; }

  describeAction(input: Record<string, unknown>): string {
    const mode = String(input['edit_mode'] || 'replace');
    const idx  = input['cell_number'] ?? 0;
    const fp   = String(input['notebook_path'] || '').split('/').slice(-2).join('/');
    return `NotebookEdit ${mode} cell#${idx} in ${fp}`;
  }

  execute(input: Record<string, unknown>): ToolResult {
    const nbPath    = input['notebook_path'] as string;
    const cellNum   = (input['cell_number'] as number) ?? 0;
    const newSource = input['new_source'] as string;
    const cellType  = (input['cell_type'] as string) || 'code';
    const editMode  = (input['edit_mode'] as string) || 'replace';

    if (!nbPath) {
      return { content: '错误: notebook_path 不能为空', isError: true };
    }

    try {
      if (!fs.existsSync(nbPath)) {
        return { content: `文件不存在: ${nbPath}`, isError: true };
      }

      const raw = fs.readFileSync(nbPath, 'utf-8');
      const nb  = JSON.parse(raw) as Notebook;

      if (!Array.isArray(nb.cells)) {
        return { content: '错误: 不是有效的 notebook 文件', isError: true };
      }

      const sourceLines = newSource.split('\n').map((l, i, arr) =>
        i < arr.length - 1 ? l + '\n' : l
      );

      if (editMode === 'delete') {
        if (cellNum < 0 || cellNum >= nb.cells.length) {
          return { content: `错误: cell 索引 ${cellNum} 超出范围（共 ${nb.cells.length} 个 cell）`, isError: true };
        }
        nb.cells.splice(cellNum, 1);
      } else if (editMode === 'insert') {
        const newCell = this.makeCell(cellType, sourceLines);
        if (cellNum < 0 || cellNum > nb.cells.length) {
          nb.cells.push(newCell);
        } else {
          nb.cells.splice(cellNum, 0, newCell);
        }
      } else {
        // replace
        if (cellNum < 0 || cellNum >= nb.cells.length) {
          return { content: `错误: cell 索引 ${cellNum} 超出范围（共 ${nb.cells.length} 个 cell）`, isError: true };
        }
        nb.cells[cellNum].source = sourceLines;
        if (cellType) {
          nb.cells[cellNum].cell_type = cellType as 'code' | 'markdown';
        }
        // 清除旧输出
        if (nb.cells[cellNum].cell_type === 'code') {
          nb.cells[cellNum].outputs = [];
          nb.cells[cellNum].execution_count = null;
        }
      }

      fs.writeFileSync(nbPath, JSON.stringify(nb, null, 1) + '\n', 'utf-8');

      const verb = editMode === 'delete' ? '已删除' : editMode === 'insert' ? '已插入' : '已替换';
      return {
        content: `${verb} cell#${cellNum}（共 ${nb.cells.length} 个 cell）`,
        isError: false,
      };
    } catch (e: any) {
      return { content: `编辑失败: ${e.message}`, isError: true };
    }
  }

  private makeCell(type: string, source: string[]): NotebookCell {
    const cell: NotebookCell = {
      cell_type: (type === 'markdown' ? 'markdown' : 'code') as 'code' | 'markdown',
      source,
      metadata: {},
    };
    if (cell.cell_type === 'code') {
      cell.outputs = [];
      cell.execution_count = null;
    }
    return cell;
  }
}
