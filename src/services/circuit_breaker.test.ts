import { CircuitBreaker } from './circuit_breaker';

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
  await test('should start in closed state', () => {
    const cb = new CircuitBreaker({ threshold: 3 });
    assert(cb.getState() === 'closed', 'Should be closed');
  });

  await test('should open after threshold failures', async () => {
    const cb = new CircuitBreaker({ threshold: 2 });
    const failFn = async () => { throw new Error('fail'); };

    try { await cb.execute(failFn); } catch {}
    try { await cb.execute(failFn); } catch {}

    assert(cb.getState() === 'open', 'Should be open after 2 failures');
  });

  await test('should reject calls when open', async () => {
    const cb = new CircuitBreaker({ threshold: 1 });
    try { await cb.execute(async () => { throw new Error('fail'); }); } catch {}

    let rejected = false;
    try {
      await cb.execute(async () => 'ok');
    } catch (e: any) {
      rejected = e.message.includes('Circuit breaker is open');
    }
    assert(rejected, 'Should reject when open');
  });

  await test('should transition to half-open after timeout', async () => {
    const cb = new CircuitBreaker({ threshold: 1, resetTimeout: 50 });
    try { await cb.execute(async () => { throw new Error('fail'); }); } catch {}

    await new Promise(r => setTimeout(r, 60));
    assert(cb.getState() === 'half-open', 'Should be half-open');
  });

  await test('should close on success in half-open', async () => {
    const cb = new CircuitBreaker({ threshold: 1, resetTimeout: 50 });
    try { await cb.execute(async () => { throw new Error('fail'); }); } catch {}

    await new Promise(r => setTimeout(r, 60));
    await cb.execute(async () => 'ok');
    assert(cb.getState() === 'closed', 'Should be closed after success');
  });

  console.log('✅ All tests passed');
}

main();
