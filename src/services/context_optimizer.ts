export interface OptimizerOptions {
  maxTokens?: number;
  truncateMessages?: boolean;
}

export interface Message {
  role: string;
  content: string;
}

export class ContextOptimizer {
  private maxTokens: number;
  private truncateMessages: boolean;

  constructor(options: OptimizerOptions = {}) {
    this.maxTokens = options.maxTokens ?? 100000;
    this.truncateMessages = options.truncateMessages ?? false;
  }

  optimize(messages: Message[]): Message[] {
    if (messages.length === 0) return [];

    let result = [...messages];
    let tokens = this.estimateTokens(result);

    while (tokens > this.maxTokens && result.length > 1) {
      const systemMessages = result.filter(m => m.role === 'system');
      const otherMessages = result.filter(m => m.role !== 'system');

      if (otherMessages.length > 1) {
        otherMessages.shift();
        result = [...systemMessages, ...otherMessages];
      } else {
        break;
      }

      tokens = this.estimateTokens(result);
    }

    if (this.truncateMessages && tokens > this.maxTokens) {
      result = result.map(msg => {
        const maxChars = Math.floor(this.maxTokens * 4 / result.length);
        if (msg.content.length > maxChars) {
          return {
            ...msg,
            content: msg.content.slice(0, maxChars) + '...',
          };
        }
        return msg;
      });
    }

    return result;
  }

  estimateTokens(messages: Message[]): number {
    let chars = 0;
    for (const msg of messages) {
      chars += msg.content.length;
    }
    return Math.ceil(chars / 4);
  }
}
