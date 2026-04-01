/**
 * 第4层：工具层 - GetEnv 环境变量工具
 *
 * 只读工具，返回指定环境变量的值。
 * 安全限制：禁止读取包含敏感关键词的 key。
 */
import type { Tool, ToolResult } from './base.js';

/** 敏感关键词：key 中包含这些词则拒绝访问 */
const SENSITIVE_PATTERNS = [
  'KEY', 'TOKEN', 'SECRET', 'PASSWORD', 'PASSWD', 'CREDENTIAL',
  'AUTH', 'PRIVATE', 'CERT', 'SIGNING',
];

export class EnvTool implements Tool {
  readonly name = 'GetEnv';
  readonly description = '读取环境变量（禁止访问包含 KEY/TOKEN/SECRET/PASSWORD 等敏感关键词的变量）';
  readonly inputSchema = {
    type: 'object',
    properties: {
      key: { type: 'string', description: '环境变量名' },
    },
    required: ['key'],
  };

  isReadOnly(): boolean { return true; }
  isConcurrencySafe(): boolean { return true; }

  describeAction(input: Record<string, unknown>): string {
    return `读取环境变量: ${String(input['key'] || '')}`;
  }

  execute(input: Record<string, unknown>): ToolResult {
    const key = String(input['key'] || '').trim();
    if (!key) {
      return { content: '错误: key 不能为空', isError: true };
    }

    // 安全检查：敏感 key 拒绝访问
    const upperKey = key.toUpperCase();
    for (const pattern of SENSITIVE_PATTERNS) {
      if (upperKey.includes(pattern)) {
        return {
          content: `拒绝访问: 环境变量 "${key}" 包含敏感关键词 "${pattern}"，出于安全考虑禁止读取`,
          isError: true,
        };
      }
    }

    const value = process.env[key];
    if (value === undefined) {
      return { content: `环境变量 "${key}" 未设置`, isError: false };
    }

    return { content: value, isError: false };
  }
}

/** 导出敏感模式列表，供测试使用 */
export { SENSITIVE_PATTERNS };
