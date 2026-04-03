import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { QueryBus } from './query_bus.ts';

interface GetUserQuery {
  type: 'GetUser';
  id: number;
}

describe('QueryBus', () => {
  it('executes registered query handler', async () => {
    const bus = new QueryBus();
    bus.register<GetUserQuery, string>('GetUser', q => `user-${q.id}`);
    const result = await bus.ask<string>({ type: 'GetUser', id: 42 });
    assert.equal(result, 'user-42');
  });

  it('throws for unregistered query', async () => {
    const bus = new QueryBus();
    await assert.rejects(
      () => bus.ask({ type: 'Missing' }),
      /No handler registered/
    );
  });

  it('throws on duplicate registration', () => {
    const bus = new QueryBus();
    bus.register('Q', () => null);
    assert.throws(() => bus.register('Q', () => null), /already registered/);
  });

  it('unregister removes handler', () => {
    const bus = new QueryBus();
    bus.register('Q', () => 1);
    bus.unregister('Q');
    assert.equal(bus.hasHandler('Q'), false);
  });

  it('registeredTypes lists all handlers', () => {
    const bus = new QueryBus();
    bus.register('A', () => 1);
    bus.register('B', () => 2);
    assert.deepEqual(bus.registeredTypes().sort(), ['A', 'B']);
  });

  it('handles async handlers', async () => {
    const bus = new QueryBus();
    bus.register('Async', async () => {
      return 'async-result';
    });
    const result = await bus.ask<string>({ type: 'Async' });
    assert.equal(result, 'async-result');
  });
});
