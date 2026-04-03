/**
 * 第3层：服务层 - 消息构建器
 *
 * 核心职责：
 * - 构建 API 消息数组
 * - 管理消息角色
 * - 格式化工具结果
 */

export interface Message {
  role: string;
  content: string;
}

export class MessageBuilder {
  private messages: Message[] = [];

  addUser(content: string): this {
    this.messages.push({ role: 'user', content });
    return this;
  }

  addAssistant(content: string): this {
    this.messages.push({ role: 'assistant', content });
    return this;
  }

  addToolResult(toolId: string, result: string): this {
    this.messages.push({
      role: 'user',
      content: `Tool ${toolId} result: ${result}`,
    });
    return this;
  }

  clear(): void {
    this.messages = [];
  }

  count(): number {
    return this.messages.length;
  }

  build(): Message[] {
    return [...this.messages];
  }
}
