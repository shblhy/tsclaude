interface Message {
  role: string;
  content: string;
}

interface ValidationResult {
  valid: boolean;
  error?: string;
}

const VALID_ROLES = ['user', 'assistant'];

export class ConversationReplayValidator {
  validateMessage(msg: Message): ValidationResult {
    if (!msg.role) return { valid: false, error: 'Missing role' };
    if (!VALID_ROLES.includes(msg.role)) return { valid: false, error: `Invalid role: ${msg.role}` };
    if (!msg.content) return { valid: false, error: 'Empty content' };
    return { valid: true };
  }

  validateSequence(msgs: Message[]): ValidationResult {
    if (msgs.length === 0) return { valid: true };
    if (msgs[0].role !== 'user') return { valid: false, error: 'First message must be from user' };
    for (let i = 0; i < msgs.length; i++) {
      const v = this.validateMessage(msgs[i]);
      if (!v.valid) return v;
      if (i > 0 && msgs[i].role === msgs[i - 1].role) {
        return { valid: false, error: `Consecutive messages with same role: ${msgs[i].role}` };
      }
    }
    return { valid: true };
  }

  validateReplay(original: Message[], replay: Message[]): ValidationResult {
    if (original.length !== replay.length) {
      return { valid: false, error: `Message count mismatch: ${original.length} vs ${replay.length}` };
    }
    for (let i = 0; i < original.length; i++) {
      if (original[i].role !== replay[i].role) {
        return { valid: false, error: `Role mismatch at index ${i}: ${original[i].role} vs ${replay[i].role}` };
      }
    }
    return { valid: true };
  }

  getMessageCount(msgs: Message[]): { user: number; assistant: number } {
    return {
      user: msgs.filter(m => m.role === 'user').length,
      assistant: msgs.filter(m => m.role === 'assistant').length,
    };
  }
}
