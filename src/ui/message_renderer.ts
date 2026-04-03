/**
 * 第1层：UI层 - 消息渲染器
 *
 * 核心职责：
 * - 渲染对话消息
 * - 格式化内容
 * - 支持 Markdown
 */

export interface Message {
  role: string;
  content: string;
  timestamp?: Date;
}

export interface RendererOptions {
  showTimestamp?: boolean;
  showRole?: boolean;
  markdown?: boolean;
  maxLength?: number;
}

export class MessageRenderer {
  private options: RendererOptions;

  constructor(options: RendererOptions = {}) {
    this.options = {
      showTimestamp: false,
      showRole: false,
      markdown: false,
      maxLength: 10000,
      ...options,
    };
  }

  render(message: Message): string {
    let output = '';

    if (this.options.showRole) {
      output += `[${message.role}] `;
    }

    if (this.options.showTimestamp && message.timestamp) {
      output += `${message.timestamp.toISOString()} `;
    }

    let content = message.content;

    if (this.options.maxLength && content.length > this.options.maxLength) {
      content = content.slice(0, this.options.maxLength) + '...';
    }

    output += content;

    return output;
  }
}
