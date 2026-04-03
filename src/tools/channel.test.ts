import { Channel } from './channel.js';

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}`);
    console.error(`  ${e.message}`);
    process.exit(1);
  }
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

async function runTests() {
  await test('should send and receive', async () => {
    const ch = new Channel<number>();
    ch.send(42);
    const value = await ch.receive();
    assert(value === 42, 'Should be 42');
  });

  await test('should buffer values', async () => {
    const ch = new Channel<number>();
    ch.send(1);
    ch.send(2);
    ch.send(3);

    assert(ch.size() === 3, 'Should have 3 items');
    assert(await ch.receive() === 1, 'Should be 1');
    assert(await ch.receive() === 2, 'Should be 2');
    assert(await ch.receive() === 3, 'Should be 3');
  });

  await test('should wait for value', async () => {
    const ch = new Channel<number>();
    let received = false;

    ch.receive().then(value => {
      assert(value === 42, 'Should be 42');
      received = true;
    });

    await new Promise(resolve => setTimeout(resolve, 10));
    assert(!received, 'Should not be received yet');

    ch.send(42);
    await new Promise(resolve => setTimeout(resolve, 10));
    assert(received, 'Should be received');
  });

  await test('should throw when sending to closed channel', async () => {
    const ch = new Channel<number>();
    ch.close();

    try {
      ch.send(42);
      throw new Error('Should have thrown');
    } catch (e: any) {
      assert(e.message === 'Channel closed', 'Should have error message');
    }
  });

  await test('should reject when receiving from closed channel', async () => {
    const ch = new Channel<number>();
    ch.close();

    try {
      await ch.receive();
      throw new Error('Should have thrown');
    } catch (e: any) {
      assert(e.message === 'Channel closed', 'Should have error message');
    }
  });

  await test('should check if closed', () => {
    const ch = new Channel<number>();
    assert(!ch.isClosed(), 'Should not be closed');
    ch.close();
    assert(ch.isClosed(), 'Should be closed');
  });

  console.log('✅ All tests passed');
}

runTests();
