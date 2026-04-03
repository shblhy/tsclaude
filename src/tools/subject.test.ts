import { Subject } from './subject.js';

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
  await test('should create subject without initial value', () => {
    const subject = new Subject<number>();
    assert(!subject.hasValue(), 'Should not have value');
    assert(subject.getValue() === undefined, 'Should be undefined');
  });

  await test('should create subject with initial value', () => {
    const subject = new Subject<number>(42);
    assert(subject.hasValue(), 'Should have value');
    assert(subject.getValue() === 42, 'Should be 42');
  });

  await test('should emit and store value', () => {
    const subject = new Subject<number>();
    let received: number[] = [];

    subject.subscribe(value => received.push(value));
    subject.next(1);
    subject.next(2);

    assert(received.length === 2, 'Should have 2 values');
    assert(subject.getValue() === 2, 'Should be 2');
  });

  await test('should convert to observable', () => {
    const subject = new Subject<number>();
    const obs = subject.asObservable();
    let received: number[] = [];

    obs.subscribe(value => received.push(value));
    subject.next(1);
    subject.next(2);

    assert(received.length === 2, 'Should have 2 values');
    assert(received[0] === 1, 'Should be 1');
    assert(received[1] === 2, 'Should be 2');
  });

  await test('should inherit observable methods', () => {
    const subject = new Subject<number>();
    const mapped = subject.map(x => x * 2);
    let received: number[] = [];

    mapped.subscribe(value => received.push(value));
    subject.next(1);
    subject.next(2);

    assert(received.length === 2, 'Should have 2 values');
    assert(received[0] === 2, 'Should be 2');
    assert(received[1] === 4, 'Should be 4');
  });

  console.log('✅ All tests passed');
}

runTests();
