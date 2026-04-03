import { Pipeline } from './pipeline.js';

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
  await test('should execute single step', () => {
    const pipeline = new Pipeline<number>();
    const result = pipeline.pipe(x => x * 2).execute(10);
    assert(result === 20, 'Should be 20');
  });

  await test('should execute multiple steps', () => {
    const pipeline = new Pipeline<number>();
    const result = pipeline
      .pipe(x => x * 2)
      .pipe(x => x + 5)
      .pipe(x => x - 3)
      .execute(10);
    assert(result === 22, 'Should be 22');
  });

  await test('should tap without changing value', () => {
    const pipeline = new Pipeline<number>();
    let tapped = 0;
    const result = pipeline
      .pipe(x => x * 2)
      .tap(x => { tapped = x; })
      .pipe(x => x + 5)
      .execute(10);
    assert(result === 25, 'Should be 25');
    assert(tapped === 20, 'Tapped should be 20');
  });

  await test('should execute async pipeline', async () => {
    const pipeline = new Pipeline<number>();
    const result = await pipeline
      .pipe(async x => x * 2)
      .pipe(async x => x + 5)
      .executeAsync(10);
    assert(result === 25, 'Should be 25');
  });

  await test('should clone pipeline', () => {
    const pipeline = new Pipeline<number>();
    pipeline.pipe(x => x * 2);
    const cloned = pipeline.clone();
    cloned.pipe(x => x + 5);

    const result1 = pipeline.execute(10);
    const result2 = cloned.execute(10);

    assert(result1 === 20, 'Original should be 20');
    assert(result2 === 25, 'Cloned should be 25');
  });

  await test('should reset pipeline', () => {
    const pipeline = new Pipeline<number>();
    pipeline.pipe(x => x * 2);
    pipeline.reset();
    const result = pipeline.execute(10);
    assert(result === 10, 'Should be 10');
  });

  await test('should throw on sync execute with async step', () => {
    const pipeline = new Pipeline<number>();
    pipeline.pipe(async x => x * 2);
    let threw = false;
    try {
      pipeline.execute(10);
    } catch {
      threw = true;
    }
    assert(threw === true, 'Should throw');
  });

  console.log('✅ All tests passed');
}

runTests();
