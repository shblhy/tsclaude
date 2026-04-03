import { SessionManager } from './session_manager';

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}: ${e.message}`);
    process.exit(1);
  }
}

function assert(condition: boolean, msg: string) {
  if (!condition) throw new Error(msg);
}

async function main() {
  await test('should start in idle state', () => {
    const manager = new SessionManager();
    assert(manager.getState() === 'idle', 'Expected idle state');
  });

  await test('should transition to running', () => {
    const manager = new SessionManager();
    manager.setState('running');
    assert(manager.getState() === 'running', 'Expected running state');
  });

  await test('should transition to requires_action with details', () => {
    const manager = new SessionManager();
    const details = {
      tool_name: 'Edit',
      action_description: 'Editing src/foo.ts',
      tool_use_id: 'tool_123',
    };
    manager.setState('requires_action', details);
    assert(manager.getState() === 'requires_action', 'Expected requires_action state');
    assert(JSON.stringify(manager.getPendingAction()) === JSON.stringify(details), 'Expected matching details');
  });

  await test('should clear pending action on idle', () => {
    const manager = new SessionManager();
    manager.setState('requires_action', {
      tool_name: 'Edit',
      action_description: 'test',
      tool_use_id: 'id',
    });
    manager.setState('idle');
    assert(manager.getPendingAction() === null, 'Expected null pending action');
  });

  await test('should notify listeners on state change', () => {
    const manager = new SessionManager();
    let notified = false;
    let receivedState = '';
    manager.onStateChange((state) => {
      notified = true;
      receivedState = state;
    });
    manager.setState('running');
    assert(notified === true, 'Expected notification');
    assert(receivedState === 'running', 'Expected running state in listener');
  });

  console.log('✅ All tests passed');
}

main();
