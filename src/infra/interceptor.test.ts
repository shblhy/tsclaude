import { InterceptorChain, Interceptor, Context } from './interceptor';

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

class LogInterceptor implements Interceptor<string> {
  logs: string[] = [];

  async intercept(context: Context<string>, next: () => Promise<void>): Promise<void> {
    this.logs.push(`before: ${context.request}`);
    await next();
    this.logs.push(`after: ${context.request}`);
  }
}

class TransformInterceptor implements Interceptor<string> {
  async intercept(context: Context<string>, next: () => Promise<void>): Promise<void> {
    context.request = context.request.toUpperCase();
    await next();
  }
}

class ResponseInterceptor implements Interceptor<string> {
  async intercept(context: Context<string>, next: () => Promise<void>): Promise<void> {
    await next();
    context.response = `processed: ${context.request}`;
  }
}

async function main() {
  await test('should execute single interceptor', async () => {
    const chain = new InterceptorChain<string>();
    const log = new LogInterceptor();
    chain.use(log);
    await chain.execute('test');
    assert(log.logs.length === 2, 'Wrong log count');
    assert(log.logs[0] === 'before: test', 'Wrong before log');
    assert(log.logs[1] === 'after: test', 'Wrong after log');
  });

  await test('should execute multiple interceptors in order', async () => {
    const chain = new InterceptorChain<string>();
    const log = new LogInterceptor();
    const transform = new TransformInterceptor();
    chain.use(log).use(transform);
    await chain.execute('test');
    assert(log.logs[0] === 'before: test', 'Wrong before log');
    assert(log.logs[1] === 'after: TEST', 'Wrong after log');
  });

  await test('should set response', async () => {
    const chain = new InterceptorChain<string>();
    const response = new ResponseInterceptor();
    chain.use(response);
    const result = await chain.execute('test');
    assert(result === 'processed: test', 'Wrong response');
  });

  await test('should pass metadata between interceptors', async () => {
    const chain = new InterceptorChain<string>();
    chain.use({
      async intercept(context, next) {
        context.metadata.set('key', 'value');
        await next();
      },
    });
    chain.use({
      async intercept(context, next) {
        assert(context.metadata.get('key') === 'value', 'Metadata not passed');
        await next();
      },
    });
    await chain.execute('test');
  });

  await test('should handle empty chain', async () => {
    const chain = new InterceptorChain<string>();
    const result = await chain.execute('test');
    assert(result === undefined, 'Should return undefined');
  });

  console.log('✅ All tests passed');
}

main();
