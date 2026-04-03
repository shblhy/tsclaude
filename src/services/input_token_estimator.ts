const CHARS_PER_TOKEN = 4;
const MESSAGE_OVERHEAD = 4; // tokens per message for role + formatting
const SYSTEM_OVERHEAD = 5;

export class InputTokenEstimator {
  estimateText(text: string): number {
    if (!text) return 0;
    return Math.ceil(text.length / CHARS_PER_TOKEN);
  }

  estimateMessages(messages: Array<{ role: string; content: string }>): number {
    if (messages.length === 0) return 0;
    let total = 0;
    for (const msg of messages) {
      total += MESSAGE_OVERHEAD + this.estimateText(msg.role) + this.estimateText(msg.content);
    }
    return total;
  }

  estimateSystemPrompt(system: string): number {
    if (!system) return 0;
    return SYSTEM_OVERHEAD + this.estimateText(system);
  }

  estimateTotal(system: string, messages: Array<{ role: string; content: string }>): number {
    return this.estimateSystemPrompt(system) + this.estimateMessages(messages);
  }

  estimateTools(tools: Array<{ name: string; description: string; parameters: unknown }>): number {
    if (tools.length === 0) return 0;
    return tools.reduce((sum, t) => {
      const text = t.name + t.description + JSON.stringify(t.parameters);
      return sum + this.estimateText(text) + 2;
    }, 0);
  }

  percentUsed(usedTokens: number, contextWindow: number): number {
    if (usedTokens <= 0) return 0;
    return Math.min(100, (usedTokens / contextWindow) * 100);
  }
}
