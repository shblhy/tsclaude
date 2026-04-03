import { Channel } from '../src/infra/channel';

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}: ${e.message}`);
    throw e;
  }
}

async function main() {
  await test('should send and receive', async () => {
    const ch = new Channel<number>();
    ch.send(42);
    const val = await ch.receive();
    if (val !== 42) throw new Error('value should be 42');
  });

  await test('should buffer values', async () => {
    const ch = new Channel<number>();
    ch.send(1);
    ch.send(2);
    ch.send(3);
    if (ch.size() !== 3) throw new Error('size should be 3');

    const v1 = await ch.receive();
    const v2 = await ch.receive();
    const v3 = await ch.receive();
    if (v1 !== 1 || v2 !== 2 || v3 !== 3) throw new Error('values should be 1,2,3');
  });

  await test('should wait for value', async () => {
    const ch = new Channel<number>();
    let received = false;

    ch.receive().then(val => {
      if (val === 99) received = true;
    });

    await new Promise(r => setTimeout(r, 10));
    if (received) throw new Error('should not receive yet');

    ch.send(99);
    await new Promise(r => setTimeout(r, 10));
    if (!received) throw new Error('should receive now');
  });

  await test('should handle close', async () => {
    const ch = new Channel<number>();
    ch.close();
    if (!ch.isClosed()) throw new Error('should be closed');

    try {
      ch.send(1);
      throw new Error('should throw on send');
    } catch (e: any) {
      if (!e.message.includes('closed')) throw e;
    }
  });

  await test('should reject waiting receivers on close', async () => {
    const ch = new Channel<number>();
    let rejected = false;

    ch.receive().catch(() => { rejected = true; });
    ch.close();

    await new Promise(r => setTimeout(r, 10));
    if (!rejected) throw new Error('should reject waiting receiver');
  });

  console.log('✅ All tests passed');
}

main();
