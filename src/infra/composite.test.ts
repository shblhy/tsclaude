import { Composite } from './composite';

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

async function testComposite() {
  const root = new Composite<number>('root');
  const child1 = new Composite<number>('child1');
  const child2 = new Composite<number>('child2');

  root.add(child1);
  root.add(child2);

  child1.setValue(10);
  child2.setValue(20);

  const children = root.getChildren();
  assert(children.length === 2, 'should have 2 children');
  assert(children[0].getValue() === 10, 'child1 value should be 10');
  assert(children[1].getValue() === 20, 'child2 value should be 20');
}

async function testRemove() {
  const root = new Composite<number>('root');
  const child = new Composite<number>('child');

  root.add(child);
  assert(root.getChildren().length === 1, 'should have 1 child');

  root.remove(child);
  assert(root.getChildren().length === 0, 'should have 0 children');
}

async function main() {
  await test('should create composite structure', testComposite);
  await test('should remove children', testRemove);
  console.log('All tests passed!');
}

main();
