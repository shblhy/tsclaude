import { Middleware } from './middleware';

async function test(name: string, fn: () => Promise<void>) {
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

async function testExecutionOrder() {
  const order: number[] = [];
  const mw = new Middleware<number, number>();

  mw.use(async (ctx, next) => {
    order.push(1);
    await next();
    order.push(4);
  });

  mw.use(async (ctx, next) => {
    order.push(2);
    await next();
    order.push(3);
  });

  await mw.execute(0);
  assert(JSON.stringify(order) === JSON.stringify([1, 2, 3, 4]), 'execution order mismatch');
}

async function testContextPassing() {
  const mw = new Middleware<number, number>();

  mw.use(async (ctx, next) => {
    ctx.value += 1;
    await next();
  });

  mw.use(async (ctx, next) => {
    ctx.value *= 2;
    await next();
  });

  const result = await mw.execute(5);
  assert(result === 12, `expected 12, got ${result}`);
}

async function testStopExecution() {
  const order: number[] = [];
  const mw = new Middleware<number, number>();

  mw.use(async (ctx) => {
    order.push(1);
  });

  mw.use(async (ctx, next) => {
    order.push(2);
    await next();
  });

  await mw.execute(0);
  assert(JSON.stringify(order) === JSON.stringify([1]), 'should stop at first middleware');
}

async function testErrorHandling() {
  const mw = new Middleware<number, number>();

  mw.use(async (ctx, next) => {
    throw new Error('test error');
  });

  try {
    await mw.execute(0);
    throw new Error('should have thrown');
  } catch (e: any) {
    assert(e.message === 'test error', 'error message mismatch');
  }
}

async function main() {
  await test('should execute middleware in order', testExecutionOrder);
  await test('should pass context through middleware', testContextPassing);
  await test('should stop execution if next is not called', testStopExecution);
  await test('should handle errors', testErrorHandling);
  console.log('All tests passed!');
}

main();
