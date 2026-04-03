import { TokenBucket } from './token_bucket';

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
  await test('should start with full capacity', () => {
    const bucket = new TokenBucket({ capacity: 10, refillRate: 1 });
    assert(bucket.getAvailable() === 10, 'Should have 10 tokens');
  });

  await test('should consume tokens', () => {
    const bucket = new TokenBucket({ capacity: 10, refillRate: 1 });
    const ok = bucket.tryConsume(3);
    assert(ok, 'Should consume successfully');
    assert(bucket.getAvailable() === 7, 'Should have 7 tokens left');
  });

  await test('should reject when insufficient tokens', () => {
    const bucket = new TokenBucket({ capacity: 5, refillRate: 1 });
    bucket.tryConsume(5);
    const ok = bucket.tryConsume(1);
    assert(!ok, 'Should reject when empty');
  });

  await test('should refill tokens over time', async () => {
    const bucket = new TokenBucket({ capacity: 10, refillRate: 10 });
    bucket.tryConsume(10);
    assert(bucket.getAvailable() === 0, 'Should be empty');

    await new Promise(r => setTimeout(r, 150));
    assert(bucket.getAvailable() > 0, 'Should have refilled');
  });

  await test('should not exceed capacity', async () => {
    const bucket = new TokenBucket({ capacity: 5, refillRate: 10 });
    await new Promise(r => setTimeout(r, 200));
    assert(bucket.getAvailable() <= 5, 'Should not exceed capacity');
  });

  await test('should wait for tokens with consume', async () => {
    const bucket = new TokenBucket({ capacity: 2, refillRate: 10 });
    bucket.tryConsume(2);

    const start = Date.now();
    await bucket.consume(1);
    const elapsed = Date.now() - start;
    assert(elapsed >= 50, 'Should have waited for refill');
  });

  console.log('✅ All tests passed');
}

main();
