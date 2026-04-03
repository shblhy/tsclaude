import { Serializer } from './serializer.js';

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
  await test('should serialize to JSON', () => {
    const obj = { name: 'test', value: 42 };
    const json = Serializer.toJSON(obj);
    assert(json === '{"name":"test","value":42}', 'Expected JSON string');
  });

  await test('should deserialize from JSON', () => {
    const json = '{"name":"test","value":42}';
    const obj = Serializer.fromJSON<{ name: string; value: number }>(json);
    assert(obj.name === 'test', 'Expected name');
    assert(obj.value === 42, 'Expected value');
  });

  await test('should serialize to query string', () => {
    const obj = { name: 'test', value: '42' };
    const query = Serializer.toQueryString(obj);
    assert(query === 'name=test&value=42', 'Expected query string');
  });

  await test('should handle special characters in query string', () => {
    const obj = { key: 'hello world', special: 'a&b=c' };
    const query = Serializer.toQueryString(obj);
    assert(query.includes('hello%20world'), 'Expected encoded space');
    assert(query.includes('a%26b%3Dc'), 'Expected encoded special chars');
  });

  await test('should deserialize from query string', () => {
    const query = 'name=test&value=42';
    const obj = Serializer.fromQueryString(query);
    assert(obj.name === 'test', 'Expected name');
    assert(obj.value === '42', 'Expected value');
  });

  await test('should handle empty values in query string', () => {
    const query = 'key1=&key2=value';
    const obj = Serializer.fromQueryString(query);
    assert(obj.key1 === '', 'Expected empty string');
    assert(obj.key2 === 'value', 'Expected value');
  });

  await test('should serialize to CSV', () => {
    const data = [
      { name: 'Alice', age: 30 },
      { name: 'Bob', age: 25 },
    ];
    const csv = Serializer.toCSV(data);
    const lines = csv.split('\n');
    assert(lines[0] === 'name,age', 'Expected headers');
    assert(lines[1] === 'Alice,30', 'Expected first row');
    assert(lines[2] === 'Bob,25', 'Expected second row');
  });

  await test('should handle empty array in CSV', () => {
    const csv = Serializer.toCSV([]);
    assert(csv === '', 'Expected empty string');
  });

  console.log('所有测试通过！');
}

runTests();
