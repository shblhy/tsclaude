/**
 * 第3层：业务逻辑层 - 会话标签系统
 *
 * 支持给会话打标签（手动 + 自动推断），用于会话管理和检索。
 *
 * 功能：
 * - add/remove/toggle/has/list/clear 基本操作
 * - 标签名自动规范化（trim + lowercase）
 * - toJSON/fromJSON 序列化
 * - matchesAny/matchesAll 过滤查询
 * - autoSuggestTags 基于工具使用和用户请求自动推断
 */

export class SessionTags {
  private tags = new Set<string>();

  /** 添加标签（自动规范化） */
  add(tag: string): void {
    const normalized = normalize(tag);
    if (normalized) this.tags.add(normalized);
  }

  /** 移除标签 */
  remove(tag: string): boolean {
    return this.tags.delete(normalize(tag));
  }

  /** 切换标签：有则删、无则加。返回操作后是否存在。 */
  toggle(tag: string): boolean {
    const normalized = normalize(tag);
    if (!normalized) return false;
    if (this.tags.has(normalized)) {
      this.tags.delete(normalized);
      return false;
    }
    this.tags.add(normalized);
    return true;
  }

  /** 检查标签是否存在 */
  has(tag: string): boolean {
    return this.tags.has(normalize(tag));
  }

  /** 获取所有标签（排序） */
  list(): string[] {
    return [...this.tags].sort();
  }

  /** 清空所有标签 */
  clear(): void {
    this.tags.clear();
  }

  /** 是否包含给定标签中的任何一个 */
  matchesAny(tags: string[]): boolean {
    if (tags.length === 0) return false;
    return tags.some(t => this.tags.has(normalize(t)));
  }

  /** 是否包含给定标签的全部 */
  matchesAll(tags: string[]): boolean {
    return tags.every(t => this.tags.has(normalize(t)));
  }

  /** 序列化为 JSON 数组 */
  toJSON(): string[] {
    return this.list();
  }

  /** 从 JSON 数组恢复 */
  static fromJSON(data: unknown): SessionTags {
    const instance = new SessionTags();
    if (Array.isArray(data)) {
      for (const item of data) {
        if (typeof item === 'string') {
          instance.add(item);
        }
      }
    }
    return instance;
  }
}

/** 规范化标签名 */
function normalize(tag: string): string {
  return tag.trim().toLowerCase();
}

/** 自动标签推断上下文 */
interface AutoTagContext {
  toolCounts?: Map<string, number>;
  userRequests?: string[];
}

/** 基于工具使用和用户请求自动推断标签 */
export function autoSuggestTags(ctx: AutoTagContext): string[] {
  const tags = new Set<string>();

  // 基于工具调用推断
  if (ctx.toolCounts) {
    const tc = ctx.toolCounts;
    if ((tc.get('Edit') ?? 0) > 0 || (tc.get('Write') ?? 0) > 0) {
      tags.add('coding');
    }
    if ((tc.get('Bash') ?? 0) > 0) {
      tags.add('shell');
    }
    if ((tc.get('Grep') ?? 0) > 0 || (tc.get('Glob') ?? 0) > 0) {
      tags.add('search');
    }
    if ((tc.get('WebFetch') ?? 0) > 0) {
      tags.add('web');
    }
  }

  // 基于用户请求文本推断
  if (ctx.userRequests) {
    const combined = ctx.userRequests.join(' ').toLowerCase();

    if (/bug|fix|修复|修正|出错|报错|错误/.test(combined)) {
      tags.add('bugfix');
    }
    if (/test|测试|spec|assert/.test(combined)) {
      tags.add('testing');
    }
    if (/refactor|重构|优化|cleanup/.test(combined)) {
      tags.add('refactor');
    }
    if (/新功能|new feature|feature|添加|新增|implement/.test(combined)) {
      tags.add('feature');
    }
    if (/文档|doc|readme|说明/.test(combined)) {
      tags.add('docs');
    }
    if (/deploy|部署|发布|release|publish/.test(combined)) {
      tags.add('deploy');
    }
    if (/review|审查|code review/.test(combined)) {
      tags.add('review');
    }
    if (/config|配置|设置|环境/.test(combined)) {
      tags.add('config');
    }
  }

  return [...tags].sort();
}
