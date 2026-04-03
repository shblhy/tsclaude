import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Outbox } from '../../src/infra/outbox.js';

describe('Outbox', () => {
  it('should add messages to outbox', () => {
    const outbox = new Outbox();
    outbox.add('event-1', { type: 'UserCreated', data: { id: 1 } });

    const messages = outbox.getPending();
    assert.strictEqual(messages.length, 1);
    assert.strictEqual(messages[0].payload.type, 'UserCreated');
  });

  it('should mark messages as sent', () => {
    const outbox = new Outbox();
    outbox.add('event-1', { type: 'UserCreated' });

    const messages = outbox.getPending();
    outbox.markSent(messages[0].id);

    assert.strictEqual(outbox.getPending().length, 0);
  });

  it('should retry failed messages', () => {
    const outbox = new Outbox();
    outbox.add('event-1', { type: 'UserCreated' });

    const messages = outbox.getPending();
    outbox.markFailed(messages[0].id);

    const pending = outbox.getPending();
    assert.strictEqual(pending.length, 1);
    assert.strictEqual(pending[0].retries, 1);
  });

  it('should not retry beyond max attempts', () => {
    const outbox = new Outbox(2);
    outbox.add('event-1', { type: 'UserCreated' });

    const msg = outbox.getPending()[0];
    outbox.markFailed(msg.id);
    outbox.markFailed(msg.id);
    outbox.markFailed(msg.id);

    assert.strictEqual(outbox.getPending().length, 0);
  });

  it('should get messages by event type', () => {
    const outbox = new Outbox();
    outbox.add('event-1', { type: 'UserCreated' });
    outbox.add('event-2', { type: 'OrderPlaced' });

    const messages = outbox.getByEvent('event-1');
    assert.strictEqual(messages.length, 1);
    assert.strictEqual(messages[0].eventType, 'event-1');
  });
});
