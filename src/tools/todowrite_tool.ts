/**
 * 第4层：工具层 - TodoWrite 工具
 *
 * 对应 Claude Code 的 TaskCreate/TaskUpdate/TaskList 工具
 * 让 AI 能在对话中创建和管理结构化任务列表
 * 帮助跟踪复杂多步骤任务的进度
 */
import type { Tool, ToolResult } from './base.js';

export interface TodoItem {
  id: string;
  content: string;
  status: 'pending' | 'in_progress' | 'completed';
}

const STATUS_ICONS: Record<string, string> = {
  pending: '○',
  in_progress: '→',
  completed: '✓',
};

export class TodoWriteTool implements Tool {
  readonly name = 'TodoWrite';
  readonly description = '创建或更新任务列表，用于跟踪多步骤工作的进度。传入完整的任务列表（覆盖写入）。';
  readonly inputSchema = {
    type: 'object',
    properties: {
      todos: {
        type: 'array',
        description: '完整的任务列表',
        items: {
          type: 'object',
          properties: {
            id:      { type: 'string', description: '任务唯一标识' },
            content: { type: 'string', description: '任务描述' },
            status:  { type: 'string', enum: ['pending', 'in_progress', 'completed'], description: '任务状态' },
          },
          required: ['content', 'status'],
        },
      },
    },
    required: ['todos'],
  };

  private todos: TodoItem[] = [];

  execute(input: Record<string, unknown>): ToolResult {
    const rawTodos = input['todos'] as Array<Record<string, unknown>> | undefined;
    if (!rawTodos || !Array.isArray(rawTodos)) {
      return { content: '参数错误: todos 必须是数组', isError: true };
    }

    // 解析并存储任务
    this.todos = rawTodos.map((item, idx) => ({
      id: (item['id'] as string) || `auto-${idx + 1}`,
      content: (item['content'] as string) || '',
      status: (['pending', 'in_progress', 'completed'].includes(item['status'] as string)
        ? item['status'] as TodoItem['status']
        : 'pending'),
    }));

    // 格式化输出
    if (this.todos.length === 0) {
      return { content: '任务列表已清空', isError: false };
    }

    const total = this.todos.length;
    const completed = this.todos.filter(t => t.status === 'completed').length;
    const inProgress = this.todos.filter(t => t.status === 'in_progress').length;

    const lines = [
      `任务列表 (${completed}/${total} 完成)`,
      '',
    ];

    for (const todo of this.todos) {
      const icon = STATUS_ICONS[todo.status] || '?';
      lines.push(`  ${icon} [${todo.id}] ${todo.content} (${todo.status})`);
    }

    if (inProgress > 0) {
      lines.push('', `进行中: ${inProgress}`);
    }

    return { content: lines.join('\n'), isError: false };
  }

  /** 获取当前任务列表（供外部访问） */
  getTodos(): TodoItem[] {
    return [...this.todos];
  }

  isReadOnly(): boolean { return false; }
  isConcurrencySafe(): boolean { return false; }
}
