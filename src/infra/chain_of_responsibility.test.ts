import { ChainOfResponsibility } from './chain_of_responsibility';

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

async function testChain() {
  const results: string[] = [];

  const chain = new ChainOfResponsibility<number>();

  chain.add(async (value, next) => {
    if (value < 10) {
      results.push('small');
      return;
    }
    await next();
  });

  chain.add(async (value, next) => {
    if (value < 100) {
      results.push('medium');
      return;
    }
    await next();
  });

  chain.add(async (value) => {
    results.push('large');
  });

  await chain.handle(5);
  assert(results[0] === 'small', 'should handle small');

  results.length = 0;
  await chain.handle(50);
  assert(results[0] === 'medium', 'should handle medium');

  results.length = 0;
  await chain.handle(500);
  assert(results[0] === 'large', 'should handle large');
}

async function main() {
  await test('should handle requests in chain', testChain);
  console.log('All tests passed!');
}

main();
