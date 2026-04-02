/**
 * Reader 测试
 *
 * 运行: npx tsx src/infra/reader.test.ts
 */

import { Reader } from './reader.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

interface Config {
  apiUrl: string;
  timeout: number;
}

function testOf() {
  const reader = Reader.of<Config, number>(42);
  const config = { apiUrl: 'http://api.com', timeout: 5000 };
  assert(reader.run(config) === 42, 'should return constant value');
  console.log('✓ testOf');
}

function testAsk() {
  const reader = Reader.ask<Config>();
  const config = { apiUrl: 'http://api.com', timeout: 5000 };
  const result = reader.run(config);
  assert(result.apiUrl === 'http://api.com', 'should return environment');
  console.log('✓ testAsk');
}

function testRun() {
  const reader = new Reader<Config, string>(cfg => cfg.apiUrl);
  const config = { apiUrl: 'http://api.com', timeout: 5000 };
  assert(reader.run(config) === 'http://api.com', 'should run with config');
  console.log('✓ testRun');
}

function testMap() {
  const reader = new Reader<Config, number>(cfg => cfg.timeout);
  const mapped = reader.map(t => t / 1000);
  const config = { apiUrl: 'http://api.com', timeout: 5000 };
  assert(mapped.run(config) === 5, 'should transform value');
  console.log('✓ testMap');
}

function testFlatMap() {
  const reader = new Reader<Config, string>(cfg => cfg.apiUrl);
  const result = reader.flatMap(url =>
    new Reader<Config, string>(cfg => `${url}?timeout=${cfg.timeout}`)
  );
  const config = { apiUrl: 'http://api.com', timeout: 5000 };
  assert(result.run(config) === 'http://api.com?timeout=5000', 'should chain readers');
  console.log('✓ testFlatMap');
}

function testLocal() {
  const reader = new Reader<Config, string>(cfg => cfg.apiUrl);
  const localized = reader.local<{ url: string }>(env => ({
    apiUrl: env.url,
    timeout: 3000
  }));
  const env = { url: 'http://test.com' };
  assert(localized.run(env) === 'http://test.com', 'should transform environment');
  console.log('✓ testLocal');
}

testOf();
testAsk();
testRun();
testMap();
testFlatMap();
testLocal();

console.log('✅ All tests passed');
