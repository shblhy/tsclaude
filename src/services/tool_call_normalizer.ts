/**
 * ToolCallNormalizer - 工具调用规范化器
 *
 * 标准化来自 API 响应的工具调用对象：
 * - ID 生成（缺失时）
 * - 工具名 PascalCase 规范化
 * - 输入 JSON 字符串解析
 * - 只读/并发安全标记
 */

export interface RawToolCall {
  type: string;
  id?: string;
  name?: string;
  input?: unknown;
}

export interface NormalizedToolCall {
  id: string;
  name: string;
  input: Record<string, unknown>;
}

/** 只读工具集合（不修改文件系统或执行副作用） */
const READ_ONLY_TOOLS = new Set(['Read', 'Glob', 'Grep', 'LS', 'ListFiles']);

/** 并发安全工具（可以并行执行） */
const CONCURRENCY_SAFE_TOOLS = new Set(['Read', 'Glob', 'Grep', 'LS', 'ListFiles', 'WebFetch']);

let idCounter = 0;
function generateId(): string {
  return `tool_${Date.now()}_${++idCounter}`;
}

function toPascalCase(name: string): string {
  if (!name) return name;
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export class ToolCallNormalizer {
  normalize(raw: RawToolCall): NormalizedToolCall {
    const id = raw.id || generateId();
    const name = toPascalCase(raw.name || '');
    const input = this.parseInput(raw.input);
    return { id, name, input };
  }

  normalizeAll(raws: RawToolCall[]): NormalizedToolCall[] {
    return raws.map(r => this.normalize(r));
  }

  isValid(raw: RawToolCall): boolean {
    return !!(raw.name && raw.type === 'tool_use');
  }

  isReadOnly(toolName: string): boolean {
    return READ_ONLY_TOOLS.has(toolName);
  }

  isConcurrencySafe(toolName: string): boolean {
    return CONCURRENCY_SAFE_TOOLS.has(toolName);
  }

  private parseInput(input: unknown): Record<string, unknown> {
    if (input === null || input === undefined) return {};
    if (typeof input === 'string') {
      try {
        const parsed = JSON.parse(input);
        return typeof parsed === 'object' && parsed !== null ? parsed as Record<string, unknown> : {};
      } catch {
        return {};
      }
    }
    if (typeof input === 'object') return input as Record<string, unknown>;
    return {};
  }
}
