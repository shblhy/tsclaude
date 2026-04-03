import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CommandBus } from './command_bus.ts';

interface CreateUserCommand {
  type: 'CreateUser';
  name: string;
}

interface DeleteUserCommand {
  type: 'DeleteUser';
  id: number;
}

describe('CommandBus', () => {
  it('executes registered handler', async () => {
    const bus = new CommandBus();
    bus.register<CreateUserCommand, string>('CreateUser', cmd => `created:${cmd.name}`);
    const result = await bus.execute<string>({ type: 'CreateUser', name: 'Alice' });
    assert.equal(result, 'created:Alice');
  });

  it('throws for unregistered command', async () => {
    const bus = new CommandBus();
    await assert.rejects(
      () => bus.execute({ type: 'Unknown' }),
      /No handler registered/
    );
  });

  it('throws when registering duplicate handler', () => {
    const bus = new CommandBus();
    bus.register('Cmd', () => {});
    assert.throws(() => bus.register('Cmd', () => {}), /already registered/);
  });

  it('unregister removes handler', async () => {
    const bus = new CommandBus();
    bus.register('X', () => 42);
    bus.unregister('X');
    assert.equal(bus.hasHandler('X'), false);
  });

  it('middleware is called in order', async () => {
    const bus = new CommandBus();
    const log: string[] = [];
    bus.use((cmd, next) => { log.push('before'); return next(); });
    bus.register('Test', () => { log.push('handler'); });
    await bus.execute({ type: 'Test' });
    assert.deepEqual(log, ['before', 'handler']);
  });

  it('hasHandler returns correct state', () => {
    const bus = new CommandBus();
    assert.equal(bus.hasHandler('X'), false);
    bus.register('X', () => {});
    assert.equal(bus.hasHandler('X'), true);
  });
});
