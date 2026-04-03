import { describe, it, expect, beforeEach } from 'bun:test';
import { ConversationHistory } from './conversation_history.js';

describe('ConversationHistory', () => {
  let history: ConversationHistory;

  beforeEach(() => {
    history = new ConversationHistory();
  });

  it('starts empty', () => {
    expect(history.getMessages()).toEqual([]);
    expect(history.length).toBe(0);
  });

  it('adds messages', () => {
    history.addMessage('user', 'hello');
    history.addMessage('assistant', 'hi');
    expect(history.length).toBe(2);
  });

  it('retrieves messages by role', () => {
    history.addMessage('user', 'q1');
    history.addMessage('assistant', 'a1');
    history.addMessage('user', 'q2');
    const userMessages = history.getMessagesByRole('user');
    expect(userMessages.length).toBe(2);
  });

  it('returns last N messages', () => {
    for (let i = 0; i < 10; i++) {
      history.addMessage('user', `msg${i}`);
    }
    const last3 = history.getLastN(3);
    expect(last3.length).toBe(3);
    expect(last3[2].content).toBe('msg9');
  });

  it('clears all messages', () => {
    history.addMessage('user', 'test');
    history.clear();
    expect(history.length).toBe(0);
  });

  it('truncates to max size', () => {
    const limited = new ConversationHistory({ maxSize: 5 });
    for (let i = 0; i < 10; i++) {
      limited.addMessage('user', `msg${i}`);
    }
    expect(limited.length).toBe(5);
  });
});
