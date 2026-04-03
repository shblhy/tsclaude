import { Iterator } from './iterator';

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

async function testBasicIteration() {
  const items = [1, 2, 3];
  const iter = new Iterator(items);

  assert(iter.hasNext(), 'should have next');
  assert(iter.next() === 1, 'first item should be 1');
  assert(iter.next() === 2, 'second item should be 2');
  assert(iter.next() === 3, 'third item should be 3');
  assert(!iter.hasNext(), 'should not have next');
}

async function testMap() {
  const items = [1, 2, 3];
  const iter = new Iterator(items);
  const mapped = iter.map(x => x * 2);

  const result: number[] = [];
  while (mapped.hasNext()) {
    result.push(mapped.next()!);
  }

  assert(JSON.stringify(result) === JSON.stringify([2, 4, 6]), 'map failed');
}

async function testFilter() {
  const items = [1, 2, 3, 4, 5];
  const iter = new Iterator(items);
  const filtered = iter.filter(x => x % 2 === 0);

  const result: number[] = [];
  while (filtered.hasNext()) {
    result.push(filtered.next()!);
  }

  assert(JSON.stringify(result) === JSON.stringify([2, 4]), 'filter failed');
}

async function testToArray() {
  const items = [1, 2, 3];
  const iter = new Iterator(items);
  const result = iter.toArray();

  assert(JSON.stringify(result) === JSON.stringify([1, 2, 3]), 'toArray failed');
}

async function main() {
  await test('should iterate over items', testBasicIteration);
  await test('should map items', testMap);
  await test('should filter items', testFilter);
  await test('should convert to array', testToArray);
  console.log('All tests passed!');
}

main();
