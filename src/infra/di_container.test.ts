import { DIContainer } from './di_container';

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

class Service {
  id = Math.random();
}

function main() {
  test('should register and resolve transient', () => {
    const container = new DIContainer();
    container.register('service', () => new Service());
    const s1 = container.resolve<Service>('service');
    const s2 = container.resolve<Service>('service');
    assert(s1.id !== s2.id, 'Should create new instances');
  });

  test('should register and resolve singleton', () => {
    const container = new DIContainer();
    container.registerSingleton('service', () => new Service());
    const s1 = container.resolve<Service>('service');
    const s2 = container.resolve<Service>('service');
    assert(s1.id === s2.id, 'Should return same instance');
  });

  test('should throw on unregistered key', () => {
    const container = new DIContainer();
    try {
      container.resolve('unknown');
      throw new Error('Should have thrown');
    } catch (e: any) {
      assert(e.message.includes('No factory'), 'Wrong error message');
    }
  });

  test('should clear all registrations', () => {
    const container = new DIContainer();
    container.register('service', () => new Service());
    container.clear();
    try {
      container.resolve('service');
      throw new Error('Should have thrown');
    } catch (e: any) {
      assert(e.message.includes('No factory'), 'Should be cleared');
    }
  });

  test('should support multiple types', () => {
    const container = new DIContainer();
    container.register('string', () => 'hello');
    container.register('number', () => 42);
    assert(container.resolve<string>('string') === 'hello', 'Wrong string');
    assert(container.resolve<number>('number') === 42, 'Wrong number');
  });

  console.log('✅ All tests passed');
}

main();
