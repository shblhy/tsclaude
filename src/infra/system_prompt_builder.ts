/**
 * SystemPromptBuilder - 系统提示构建器
 *
 * 对应 Claude Code 的 src/utils/queryContext.ts
 * 用于动态构建[REDACTED]
 */

export interface ToolDefinition {
  name: string;
  description: string;
  parameters?: Record<string, any>;
}

export class SystemPromptBuilder {
  private instructions: string[] = [];
  private context: Map<string, string> = new Map();
  private tools: ToolDefinition[] = [];
  private sections: Map<string, string> = new Map();
  private template: string = '';
  private variables: Map<string, string> = new Map();

  /**
   * 添加指令
   */
  addInstruction(instruction: string): this {
    this.instructions.push(instruction);
    return this;
  }

  /**
   * 添加上下文
   */
  addContext(key: string, value: string): this {
    this.context.set(key, value);
    return this;
  }

  /**
   * 添加工具定义
   */
  addTool(tool: ToolDefinition): this {
    this.tools.push(tool);
    return this;
  }

  /**
   * 添加章节
   */
  addSection(title: string, content: string): this {
    this.sections.set(title, content);
    return this;
  }

  /**
   * 设置模板
   */
  setTemplate(template: string): this {
    this.template = template;
    return this;
  }

  /**
   * 设置变量
   */
  setVariable(key: string, value: string): this {
    this.variables.set(key, value);
    return this;
  }

  /**
   * 清空所有内容
   */
  clear(): this {
    this.instructions = [];
    this.context.clear();
    this.tools = [];
    this.sections.clear();
    this.template = '';
    this.variables.clear();
    return this;
  }

  /**
   * 构建系统提示
   */
  build(): string {
    if (this.template) {
      return this.buildFromTemplate();
    }

    const parts: string[] = [];

    // 添加指令
    if (this.instructions.length > 0) {
      parts.push(this.instructions.join('\n'));
    }

    // 添加章节
    for (const [title, content] of this.sections) {
      parts.push(`# ${title}\n${content}`);
    }

    // 添加上下文
    if (this.context.size > 0) {
      const contextLines = Array.from(this.context.entries())
        .map(([k, v]) => `${k}: ${v}`);
      parts.push('## Context\n' + contextLines.join('\n'));
    }

    // 添加工具
    if (this.tools.length > 0) {
      const toolLines = this.tools.map(t =>
        `- ${t.name}: ${t.description}`
      );
      parts.push('## Available Tools\n' + toolLines.join('\n'));
    }

    return parts.join('\n\n');
  }

  /**
   * 从模板构建
   */
  private buildFromTemplate(): string {
    let result = this.template;
    for (const [key, value] of this.variables) {
      result = result.replace(new RegExp(`{{${key}}}`, 'g'), value);
    }
    return result;
  }
}
