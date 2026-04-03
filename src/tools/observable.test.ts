import { Observable } from './observable.js';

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
  await test('should subscribe and receive values', () => {
    const obs = new Observable<number>();
    let received: number[] = [];

    obs.subscribe(value => received.push(value));

    obs.next(1);
    obs.next(2);
    obs.next(3);

    assert(received.length === 3, 'Should have 3 values');
    assert(received[0] === 1, 'Should be 1');
    assert(received[1] === 2, 'Should be 2');
    assert(received[2] === 3, 'Should be 3');
  });

  await test('should handle multiple subscribers', () => {
    const obs = new Observable<number>();
    let received1: number[] = [];
    let received2: number[] = [];

    obs.subscribe(value => received1.push(value));
    obs.subscribe(value => received2.push(value));

    obs.next(42);

    assert(received1.length === 1, 'Should have 1 value');
    assert(received2.length === 1, 'Should have 1 value');
    assert(received1[0] === 42, 'Should be 42');
    assert(received2[0] === 42, 'Should be 42');
  });

  await test('should unsubscribe', () => {
    const obs = new Observable<number>();
    let received: number[] = [];

    const sub = obs.subscribe(value => received.push(value));

    obs.next(1);
    sub.unsubscribe();
    obs.next(2);

    assert(received.length === 1, 'Should have 1 value');
    assert(received[0] === 1, 'Should be 1');
  });

  await test('should handle errors', () => {
    const obs = new Observable<number>();
    let errorReceived: Error | null = null;

    obs.subscribe(
      undefined,
      error => { errorReceived = error; }
    );

    const testError = new Error('test error');
    obs.error(testError);

    assert(errorReceived === testError, 'Should receive error');
  });

  await test('should handle completion', () => {
    const obs = new Observable<number>();
    let completed = false;

    obs.subscribe(
      undefined,
      undefined,
      () => { completed = true; }
    );

    obs.complete();

    assert(completed, 'Should be completed');
  });

  await test('should map values', () => {
    const obs = new Observable<number>();
    const mapped = obs.map(x => x * 2);
    let received: number[] = [];

    mapped.subscribe(value => received.push(value));

    obs.next(1);
    obs.next(2);
    obs.next(3);

    assert(received.length === 3, 'Should have 3 values');
    assert(received[0] === 2, 'Should be 2');
    assert(received[1] === 4, 'Should be 4');
    assert(received[2] === 6, 'Should be 6');
  });

  await test('should filter values', () => {
    const obs = new Observable<number>();
    const filtered = obs.filter(x => x % 2 === 0);
    let received: number[] = [];

    filtered.subscribe(value => received.push(value));

    obs.next(1);
    obs.next(2);
    obs.next(3);
    obs.next(4);

    assert(received.length === 2, 'Should have 2 values');
    assert(received[0] === 2, 'Should be 2');
    assert(received[1] === 4, 'Should be 4');
  });

  console.log('✅ All tests passed');
}

runTests();
