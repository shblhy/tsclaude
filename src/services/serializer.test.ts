/**
 * Serializer 测试
 *
 * 运行: npx tsx src/services/serializer.test.ts
 */

import { Serializer } from './serializer.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

function testBasicSerialize() {
  const serializer = new Serializer();

  const obj = { name: 'Alice', age: 30 };
  const serialized = serializer.serialize(obj);

  assert(typeof serialized === 'string', 'should return string');
  assert(serialized.includes('Alice'), 'should contain data');

  console.log('✓ testBasicSerialize');
}

function testBasicDeserialize() {
  const serializer = new Serializer();

  const obj = { name: 'Bob', age: 25 };
  const serialized = serializer.serialize(obj);
  const deserialized = serializer.deserialize(serialized);

  assert(deserialized.name === 'Bob', 'should deserialize name');
  assert(deserialized.age === 25, 'should deserialize age');

  console.log('✓ testBasicDeserialize');
}

function testDate() {
  const serializer = new Serializer();

  const date = new Date('2024-01-01T00:00:00Z');
  const obj = { created: date };

  const serialized = serializer.serialize(obj);
  const deserialized = serializer.deserialize(serialized);

  // JSON.stringify converts Date to ISO string by default
  assert(typeof deserialized.created === 'string', 'should serialize Date as ISO string');
  assert(deserialized.created === '2024-01-01T00:00:00.000Z', 'should preserve date value');

  console.log('✓ testDate');
}

function testNestedObjects() {
  const serializer = new Serializer();

  const obj = {
    user: {
      name: 'Charlie',
      profile: {
        age: 35,
        city: 'NYC',
      },
    },
  };

  const serialized = serializer.serialize(obj);
  const deserialized = serializer.deserialize(serialized);

  assert(deserialized.user.name === 'Charlie', 'should deserialize nested name');
  assert(deserialized.user.profile.age === 35, 'should deserialize deeply nested age');

  console.log('✓ testNestedObjects');
}

function testArrays() {
  const serializer = new Serializer();

  const obj = {
    items: [1, 2, 3],
    users: [{ name: 'Alice' }, { name: 'Bob' }],
  };

  const serialized = serializer.serialize(obj);
  const deserialized = serializer.deserialize(serialized);

  assert(Array.isArray(deserialized.items), 'should deserialize as array');
  assert(deserialized.items.length === 3, 'should preserve array length');
  assert(deserialized.users[0].name === 'Alice', 'should deserialize array of objects');

  console.log('✓ testArrays');
}

function testUndefinedAndNull() {
  const serializer = new Serializer();

  const obj = {
    a: undefined,
    b: null,
    c: 'value',
  };

  const serialized = serializer.serialize(obj);
  const deserialized = serializer.deserialize(serialized);

  assert(deserialized.b === null, 'should preserve null');
  assert(deserialized.c === 'value', 'should preserve value');

  console.log('✓ testUndefinedAndNull');
}

function testInvalidJson() {
  const serializer = new Serializer();

  let threw = false;
  try {
    serializer.deserialize('invalid json');
  } catch (e) {
    threw = true;
  }

  assert(threw === true, 'should throw on invalid JSON');

  console.log('✓ testInvalidJson');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function runTests() {
  try {
    testBasicSerialize();
    testBasicDeserialize();
    testDate();
    testNestedObjects();
    testArrays();
    testUndefinedAndNull();
    testInvalidJson();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
