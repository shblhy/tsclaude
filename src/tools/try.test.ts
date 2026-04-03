import { Try } from './try.js';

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
  await test('should create success', () => {
    const t = Try.of(() => 42);
    assert(t.isSuccess() === true, 'Should be success');
    assert(t.isFailure() === false, 'Should not be failure');
  });

  await test('should create failure', () => {
    const t = Try.of(() => {
      throw new Error('fail');
    });
    assert(t.isSuccess() === false, 'Should not be success');
    assert(t.isFailure() === true, 'Should be failure');
  });

  await test('should get success value', () => {
    const t = Try.of(() => 42);
    assert(t.get() === 42, 'Should be 42');
  });

  await test('should throw on get failure', () => {
    const t = Try.of(() => {
      throw new Error('fail');
    });
    let threw = false;
    try {
      t.get();
    } catch {
      threw = true;
    }
    assert(threw === true, 'Should throw');
  });

  await test('should get or else success', () => {
    const t = Try.of(() => 42);
    assert(t.getOrElse(0) === 42, 'Should be 42');
  });

  await test('should get or else failure', () => {
    const t = Try.of(() => {
      throw new Error('fail');
    });
    assert(t.getOrElse(0) === 0, 'Should be 0');
  });

  await test('should map success', () => {
    const t = Try.of(() => 10);
    const mapped = t.map(x => x * 2);
    assert(mapped.get() === 20, 'Should be 20');
  });

  await test('should not map failure', () => {
    const t = Try.of(() => {
      throw new Error('fail');
    });
    const mapped = t.map(x => x * 2);
    assert(mapped.isFailure() === true, 'Should remain failure');
  });

  await test('should flatMap success', () => {
    const t = Try.of(() => 10);
    const mapped = t.flatMap(x => Try.of(() => x * 2));
    assert(mapped.get() === 20, 'Should be 20');
  });

  await test('should not flatMap failure', () => {
    const t = Try.of(() => {
      throw new Error('fail');
    });
    const mapped = t.flatMap(x => Try.of(() => x * 2));
    assert(mapped.isFailure() === true, 'Should remain failure');
  });

  await test('should not recover success', () => {
    const t = Try.of(() => 42);
    const recovered = t.recover(() => 0);
    assert(recovered.get() === 42, 'Should be 42');
  });

  await test('should recover failure', () => {
    const t = Try.of(() => {
      throw new Error('fail');
    });
    const recovered = t.recover(() => 0);
    assert(recovered.get() === 0, 'Should be 0');
  });

  await test('should convert success to option', () => {
    const t = Try.of(() => 42);
    const opt = t.toOption();
    assert(opt.isSome() === true, 'Should be some');
  });

  await test('should convert failure to option', () => {
    const t = Try.of(() => {
      throw new Error('fail');
    });
    const opt = t.toOption();
    assert(opt.isNone() === true, 'Should be none');
  });

  console.log('✅ All tests passed');
}

runTests();
