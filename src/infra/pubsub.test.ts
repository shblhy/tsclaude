import { describe, it, expect } from 'vitest';
import { PubSub } from './pubsub';

describe('PubSub', () => {
  it('should publish and subscribe', () => {
    const pubsub = new PubSub();
    let received = '';
    pubsub.subscribe('test', (data) => { received = data; });
    pubsub.publish('test', 'hello');
    expect(received).toBe('hello');
  });

  it('should handle multiple topics', () => {
    const pubsub = new PubSub();
    const results: string[] = [];
    pubsub.subscribe('topic1', (data) => results.push(`1:${data}`));
    pubsub.subscribe('topic2', (data) => results.push(`2:${data}`));
    pubsub.publish('topic1', 'a');
    pubsub.publish('topic2', 'b');
    expect(results).toContain('1:a');
    expect(results).toContain('2:b');
  });

  it('should notify all subscribers', () => {
    const pubsub = new PubSub();
    let count = 0;
    pubsub.subscribe('event', () => count++);
    pubsub.subscribe('event', () => count++);
    pubsub.publish('event', null);
    expect(count).toBe(2);
  });

  it('should unsubscribe', () => {
    const pubsub = new PubSub();
    let count = 0;
    const unsubscribe = pubsub.subscribe('event', () => count++);
    pubsub.publish('event', null);
    unsubscribe();
    pubsub.publish('event', null);
    expect(count).toBe(1);
  });

  it('should not throw for nonexistent topic', () => {
    const pubsub = new PubSub();
    expect(() => pubsub.publish('nonexistent', 'data')).not.toThrow();
  });
});
