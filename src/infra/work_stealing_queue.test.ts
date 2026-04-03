import { WorkStealingQueue } from './work_stealing_queue';

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}: ${e.message}`);
    throw e;
  }
}

async function main() {
  await test('should push and pop from same end', async () => {
    const queue = new WorkStealingQueue<number>();

    queue.push(1);
    queue.push(2);
    queue.push(3);

    const v1 = queue.pop();
    const v2 = queue.pop();
    const v3 = queue.pop();

    if (v1 !== 3) throw new Error('v1 should be 3');
    if (v2 !== 2) throw new Error('v2 should be 2');
    if (v3 !== 1) throw new Error('v3 should be 1');
  });

  await test('should steal from opposite end', async () => {
    const queue = new WorkStealingQueue<string>();

    queue.push('a');
    queue.push('b');
    queue.push('c');

    const v1 = queue.steal();
    const v2 = queue.steal();

    if (v1 !== 'a') throw new Error('v1 should be a');
    if (v2 !== 'b') throw new Error('v2 should be b');

    const v3 = queue.pop();
    if (v3 !== 'c') throw new Error('v3 should be c');
  });

  await test('should return null when empty', () => {
    const queue = new WorkStealingQueue<number>();

    const v1 = queue.pop();
    const v2 = queue.steal();

    if (v1 !== null) throw new Error('pop should return null');
    if (v2 !== null) throw new Error('steal should return null');
  });

  await test('should report size', () => {
    const queue = new WorkStealingQueue<number>();

    if (queue.size() !== 0) throw new Error('size should be 0');

    queue.push(1);
    if (queue.size() !== 1) throw new Error('size should be 1');

    queue.push(2);
    if (queue.size() !== 2) throw new Error('size should be 2');

    queue.pop();
    if (queue.size() !== 1) throw new Error('size should be 1');
  });

  await test('should check if empty', () => {
    const queue = new WorkStealingQueue<string>();

    if (!queue.isEmpty()) throw new Error('should be empty');

    queue.push('test');
    if (queue.isEmpty()) throw new Error('should not be empty');

    queue.pop();
    if (!queue.isEmpty()) throw new Error('should be empty');
  });

  await test('should handle interleaved operations', () => {
    const queue = new WorkStealingQueue<number>();

    queue.push(1);
    queue.push(2);

    const s1 = queue.steal();
    if (s1 !== 1) throw new Error('s1 should be 1');

    queue.push(3);

    const p1 = queue.pop();
    if (p1 !== 3) throw new Error('p1 should be 3');

    const s2 = queue.steal();
    if (s2 !== 2) throw new Error('s2 should be 2');

    if (!queue.isEmpty()) throw new Error('should be empty');
  });

  await test('should simulate work stealing scenario', () => {
    const owner = new WorkStealingQueue<number>();
    const results: number[] = [];

    for (let i = 0; i < 10; i++) {
      owner.push(i);
    }

    while (!owner.isEmpty()) {
      const work = owner.pop();
      if (work !== null) {
        results.push(work);
      }
    }

    if (results.length !== 10) throw new Error('should have 10 results');
  });

  await test('should allow stealing while owner works', () => {
    const queue = new WorkStealingQueue<string>();

    queue.push('a');
    queue.push('b');
    queue.push('c');
    queue.push('d');

    const stolen1 = queue.steal();
    const owned1 = queue.pop();
    const stolen2 = queue.steal();
    const owned2 = queue.pop();

    if (stolen1 !== 'a') throw new Error('stolen1 should be a');
    if (owned1 !== 'd') throw new Error('owned1 should be d');
    if (stolen2 !== 'b') throw new Error('stolen2 should be b');
    if (owned2 !== 'c') throw new Error('owned2 should be c');
  });

  console.log('✅ All tests passed');
}

main();
