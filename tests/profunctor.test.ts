import { Profunctor } from '../src/infra/profunctor';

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
  await test('should create profunctor', () => {
    const p = Profunctor.of((x: number) => x * 2);
    if (p.run(5) !== 10) throw new Error('run should return 10');
  });

  await test('should run function', () => {
    const p = Profunctor.of((s: string) => s.length);
    if (p.run('hello') !== 5) throw new Error('run should return 5');
  });

  await test('should dimap both sides', () => {
    const p = Profunctor.of((x: number) => x * 2);
    const p2 = p.dimap((s: string) => s.length, (n: number) => n + 1);
    if (p2.run('abc') !== 7) throw new Error('result should be 7');
  });

  await test('should lmap input', () => {
    const p = Profunctor.of((x: number) => x * 2);
    const p2 = p.lmap((s: string) => s.length);
    if (p2.run('test') !== 8) throw new Error('result should be 8');
  });

  await test('should rmap output', () => {
    const p = Profunctor.of((x: number) => x * 2);
    const p2 = p.rmap((n: number) => n + 10);
    if (p2.run(5) !== 20) throw new Error('result should be 20');
  });

  await test('should compose profunctors', () => {
    const p1 = Profunctor.of((x: number) => x * 2);
    const p2 = Profunctor.of((x: number) => x + 3);
    const p3 = p1.compose(p2);
    if (p3.run(5) !== 13) throw new Error('result should be 13');
  });

  console.log('✅ All tests passed');
}

main();
