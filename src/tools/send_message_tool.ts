/**
 * 第4层：工具层 - SendMessage 工具
 *
 * 对应 Claude Code 的 SendMessageTool
 * 用于 Agent 间发送异步消息（DM 或广播）
 */

import type { Tool, ToolResult } from './base.js';
import { AgentMailbox } from '../services/agent_mailbox.js';

export interface SendMessageInput {
  to: string;       // agent 名称，或 "*" 广播
  message: string;  // 消息内容
  summary: string;  // 5-10 字的摘要（显示在预览中）
}

export class SendMessageTool implements Tool {
  readonly name = 'SendMessage';
  readonly description =
    'Send a message to another agent (teammate). Use "to: \\"*\\"" to broadcast to all teammates. Messages are delivered asynchronously. The "summary" field (5-10 words) is shown as a preview notification.';

  readonly inputSchema = {
    type: 'object' as const,
    properties: {
      to: {
        type: 'string',
        description: 'Recipient: teammate name, or "*" for broadcast to all teammates',
      },
      message: {
        type: 'string',
        description: 'Message content (plain text or JSON)',
      },
      summary: {
        type: 'string',
        description: 'A 5-10 word summary shown as a preview in the UI',
      },
    },
    required: ['to', 'message', 'summary'],
  };

  private readonly agentName: string;
  private readonly mailbox: AgentMailbox;

  constructor(agentName: string, mailbox?: AgentMailbox) {
    this.agentName = agentName;
    this.mailbox = mailbox ?? new AgentMailbox();
  }

  isReadOnly(): boolean {
    return true; // 发送消息是幂等的，不修改本地文件系统
  }

  isConcurrencySafe(): boolean {
    return true;
  }

  async execute(input: SendMessageInput): Promise<ToolResult> {
    if (input.to === '*') {
      // 广播模式
      await this.mailbox.broadcast(this.agentName, input.message, input.summary);
      const agents = this.mailbox.getRegisteredAgents().filter(a => a !== this.agentName);
      return {
        content: `Broadcast sent to ${agents.length} agent(s): ${agents.join(', ')}`,
        isError: false,
      };
    } else {
      // 单播模式
      const msg = await this.mailbox.send(input.to, {
        from: this.agentName,
        summary: input.summary,
        content: input.message,
      });
      return {
        content: `Message sent to ${input.to} (id: ${msg.id})`,
        isError: false,
      };
    }
  }
}
