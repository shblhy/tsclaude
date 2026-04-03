import { Reader } from './reader.js';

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

type Config = { apiUrl: string; timeout: number };

async function runTests() {
  await test('should create reader with value', () => {
    const reader = Reader.of<Config, number>(42);
    const config: Config = { apiUrl: 'http://api.com', timeout: 5000 };
    const result = reader.run(config);
    assert(result === 42, 'Should be 42');
  });

  await test('should ask for environment', () => {
    const reader = Reader.ask<Config>();
    const config: Config = { apiUrl: 'http://api.com', timeout: 5000 };
    const result = reader.run(config);
    assert(result.apiUrl === 'http://api.com', 'Should get config');
  });

  await test('should map value', () => {
    const reader = Reader.ask<Config>().map(c => c.timeout);
    const config: Config = { apiUrl: 'http://api.com', timeout: 5000 };
    const result = reader.run(config);
    assert(result === 5000, 'Should be 5000');
  });

  await test('should flatMap', () => {
    const reader = Reader.ask<Config>()
      .flatMap(c => Reader.of(c.timeout * 2));
    const config: Config = { apiUrl: 'http://api.com', timeout: 5000 };
    const result = reader.run(config);
    assert(result === 10000, 'Should be 10000');
  });

  await test('should use local to transform environment', () => {
    const reader = Reader.ask<number>().map(x => x * 2);
    const localReader = reader.local<Config>(c => c.timeout);
    const config: Config = { apiUrl: 'http://api.com', timeout: 100 };
    const result = localReader.run(config);
    assert(result === 200, 'Should be 200');
  });

  await test('should compose readers', () => {
    const getUrl = Reader.ask<Config>().map(c => c.apiUrl);
    const getTimeout = Reader.ask<Config>().map(c => c.timeout);

    const combined = getUrl.flatMap(url =>
      getTimeout.map(timeout => `${url} (${timeout}ms)`)
    );

    const config: Config = { apiUrl: 'http://api.com', timeout: 5000 };
    const result = combined.run(config);
    assert(result === 'http://api.com (5000ms)', 'Should combine values');
  });

  console.log('✅ All tests passed');
}

runTests();
