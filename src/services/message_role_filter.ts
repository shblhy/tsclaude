/**
 * MessageRoleFilter - 消息角色过滤器
 *
 * 对 AI 对话消息列表按角色进行筛选、排除、统计，
 * 支持 user/assistant/system/tool 等标准角色。
 */
export interface Message {
  role: string;
  content: string;
}

export class MessageRoleFilter {
  filterByRole(messages: Message[], role: string): Message[] {
    return messages.filter(m => m.role === role);
  }

  excludeRole(messages: Message[], role: string): Message[] {
    return messages.filter(m => m.role !== role);
  }

  getLastByRole(messages: Message[], role: string): Message | undefined {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === role) return messages[i];
    }
    return undefined;
  }

  countByRole(messages: Message[]): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const msg of messages) {
      counts[msg.role] = (counts[msg.role] ?? 0) + 1;
    }
    return counts;
  }
}
