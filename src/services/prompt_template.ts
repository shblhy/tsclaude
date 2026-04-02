/**
 * 第3层：业务逻辑层 - 提示词模板引擎
 *
 * 支持 {{variable}} 变量替换、{{var|default}} 默认值、
 * {{#if var}}条件块{{/if}} 条件渲染。
 *
 * 用于动态生成系统提示词和工具描述。
 */

type Variables = Record<string, string>;

/**
 * 渲染模板（便捷函数）
 *
 * 语法：
 * - {{name}} → 变量替换（未定义替换为空）
 * - {{name|default}} → 带默认值的变量替换
 * - {{#if name}}content{{/if}} → 条件块（变量存在且非空时显示）
 */
export function renderTemplate(template: string, vars: Variables): string {
  if (!template) return '';

  let result = template;

  // 1. 处理条件块 {{#if var}}...{{/if}}
  result = result.replace(
    /\{\{#if\s+(\w+)\}\}([\s\S]*?)\{\{\/if\}\}/g,
    (_match, varName: string, content: string) => {
      const value = vars[varName];
      if (value && value.length > 0) {
        // 条件块内容也需要变量替换
        return replaceVars(content, vars);
      }
      return '';
    },
  );

  // 2. 处理变量替换（带默认值和不带默认值）
  result = replaceVars(result, vars);

  return result;
}

/** 替换 {{var}} 和 {{var|default}} */
function replaceVars(text: string, vars: Variables): string {
  return text.replace(
    /\{\{(\w+)(?:\|([^}]*))?\}\}/g,
    (_match, varName: string, defaultValue?: string) => {
      const value = vars[varName];
      if (value !== undefined && value !== '') return value;
      if (defaultValue !== undefined) return defaultValue;
      return '';
    },
  );
}

/** 提示词模板类（可复用） */
export class PromptTemplate {
  constructor(private template: string) {}

  /** 渲染模板 */
  render(vars: Variables): string {
    return renderTemplate(this.template, vars);
  }

  /** 提取模板中引用的所有变量名（去重） */
  variables(): string[] {
    const vars = new Set<string>();

    // 普通变量 {{name}} 和 {{name|default}}
    const varPattern = /\{\{(\w+)(?:\|[^}]*)?\}\}/g;
    let match;
    while ((match = varPattern.exec(this.template)) !== null) {
      vars.add(match[1]);
    }

    // 条件变量 {{#if name}}
    const ifPattern = /\{\{#if\s+(\w+)\}\}/g;
    while ((match = ifPattern.exec(this.template)) !== null) {
      vars.add(match[1]);
    }

    return [...vars].sort();
  }

  /** 获取原始模板 */
  getTemplate(): string {
    return this.template;
  }
}
