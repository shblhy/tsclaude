import { describe, it, expect } from 'vitest';
import { ConversationReplayEngine, type ReplayMessage } from './conversation_replay_engine';

describe('ConversationReplayEngine', () => {
  const messages: ReplayMessage[] = [
    { id: '1', role: 'user', content: 'hello', timestamp: 1000 },
    { id: '2', role: 'assistant', content: 'hi there', timestamp: 2000 },
    { id: '3', role: 'user', content: 'how are you?', timestamp: 3000 },
    { id: '4', role: 'assistant', content: 'I am good', timestamp: 4000 },
    { id: '5', role: 'user', content: 'bye', timestamp: 5000 },
  ];

  it('replays all messages in order', () => {
    const engine = new ConversationReplayEngine(messages);
    const replayed: ReplayMessage[] = [];
    engine.replay(msg => replayed.push(msg));
    expect(replayed).toHaveLength(5);
    expect(replayed[0].id).toBe('1');
    expect(replayed[4].id).toBe('5');
  });

  it('replays from a specific message id', () => {
    const engine = new ConversationReplayEngine(messages);
    const replayed: ReplayMessage[] = [];
    engine.replayFrom('3', msg => replayed.push(msg));
    expect(replayed[0].id).toBe('3');
    expect(replayed).toHaveLength(3);
  });

  it('replays up to a specific message id', () => {
    const engine = new ConversationReplayEngine(messages);
    const replayed: ReplayMessage[] = [];
    engine.replayUpTo('3', msg => replayed.push(msg));
    expect(replayed).toHaveLength(3);
    expect(replayed[2].id).toBe('3');
  });

  it('replays only user messages when filtered by role', () => {
    const engine = new ConversationReplayEngine(messages);
    const replayed: ReplayMessage[] = [];
    engine.replay(msg => replayed.push(msg), { role: 'user' });
    expect(replayed.every(m => m.role === 'user')).toBe(true);
    expect(replayed).toHaveLength(3);
  });

  it('returns slice of messages between two IDs', () => {
    const engine = new ConversationReplayEngine(messages);
    const slice = engine.slice('2', '4');
    expect(slice[0].id).toBe('2');
    expect(slice[slice.length - 1].id).toBe('4');
    expect(slice).toHaveLength(3);
  });

  it('returns empty array for non-existent from id', () => {
    const engine = new ConversationReplayEngine(messages);
    const replayed: ReplayMessage[] = [];
    engine.replayFrom('999', msg => replayed.push(msg));
    expect(replayed).toHaveLength(0);
  });

  it('reports total message count', () => {
    const engine = new ConversationReplayEngine(messages);
    expect(engine.messageCount).toBe(5);
  });

  it('finds message by id', () => {
    const engine = new ConversationReplayEngine(messages);
    const msg = engine.findById('3');
    expect(msg?.content).toBe('how are you?');
  });

  it('returns undefined for missing id', () => {
    const engine = new ConversationReplayEngine(messages);
    expect(engine.findById('xyz')).toBeUndefined();
  });
});
