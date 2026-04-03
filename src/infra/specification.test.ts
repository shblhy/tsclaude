import { BaseSpecification } from './specification';

async function test(name: string, fn: () => void) {
  try {
    fn();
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

class GreaterThanSpec extends BaseSpecification<number> {
  constructor(private threshold: number) {
    super();
  }

  isSatisfiedBy(candidate: number): boolean {
    return candidate > this.threshold;
  }
}

class LessThanSpec extends BaseSpecification<number> {
  constructor(private threshold: number) {
    super();
  }

  isSatisfiedBy(candidate: number): boolean {
    return candidate < this.threshold;
  }
}

function main() {
  test('should satisfy single specification', () => {
    const spec = new GreaterThanSpec(5);
    assert(spec.isSatisfiedBy(10), 'Should satisfy');
    assert(!spec.isSatisfiedBy(3), 'Should not satisfy');
  });

  test('should combine with AND', () => {
    const spec = new GreaterThanSpec(5).and(new LessThanSpec(10));
    assert(spec.isSatisfiedBy(7), 'Should satisfy both');
    assert(!spec.isSatisfiedBy(3), 'Should not satisfy first');
    assert(!spec.isSatisfiedBy(12), 'Should not satisfy second');
  });

  test('should combine with OR', () => {
    const spec = new GreaterThanSpec(10).or(new LessThanSpec(5));
    assert(spec.isSatisfiedBy(15), 'Should satisfy first');
    assert(spec.isSatisfiedBy(3), 'Should satisfy second');
    assert(!spec.isSatisfiedBy(7), 'Should not satisfy either');
  });

  test('should negate with NOT', () => {
    const spec = new GreaterThanSpec(5).not();
    assert(spec.isSatisfiedBy(3), 'Should satisfy negation');
    assert(!spec.isSatisfiedBy(10), 'Should not satisfy negation');
  });

  test('should chain multiple operations', () => {
    const spec = new GreaterThanSpec(0)
      .and(new LessThanSpec(100))
      .and(new GreaterThanSpec(10).not());
    assert(spec.isSatisfiedBy(5), 'Should satisfy complex spec');
    assert(!spec.isSatisfiedBy(15), 'Should not satisfy complex spec');
  });

  console.log('✅ All tests passed');
}

main();
