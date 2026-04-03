type Message = { role: string; content: string };

export class MessageCompactor {
  constructor(private readonly keepRecent = 10) {}

  compact(messages: Message[]): Message[] {
    if (messages.length <= this.keepRecent) return messages;

    const system = messages.filter(m => m.role === 'system');
    const nonSystem = messages.filter(m => m.role !== 'system');
    
    if (nonSystem.length <= this.keepRecent) return messages;

    const toRemove = nonSystem.length - this.keepRecent;
    const removed = nonSystem.slice(0, toRemove);
    const kept = nonSystem.slice(toRemove);

    const summary: Message = {
      role: 'user',
      content: `[Earlier conversation summary: ${removed.length} messages compacted]`
    };

    return [...system, summary, ...kept];
  }
}
