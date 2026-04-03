import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Container } from './container.js';

describe('Container', () => {
  it('should register and resolve service', () => {
    const container = new Container();

    class Service {
      getValue() { return 42; }
    }

    container.register('service', () => new Service());
    const service = container.resolve<Service>('service');

    assert.strictEqual(service.getValue(), 42);
  });

  it('should return singleton by default', () => {
    const container = new Container();

    class Service {
      id = Math.random();
    }

    container.register('service', () => new Service());

    const s1 = container.resolve<Service>('service');
    const s2 = container.resolve<Service>('service');

    assert.strictEqual(s1.id, s2.id);
  });

  it('should support transient lifetime', () => {
    const container = new Container();

    class Service {
      id = Math.random();
    }

    container.register('service', () => new Service(), { lifetime: 'transient' });

    const s1 = container.resolve<Service>('service');
    const s2 = container.resolve<Service>('service');

    assert.notStrictEqual(s1.id, s2.id);
  });

  it('should resolve dependencies', () => {
    const container = new Container();

    class Logger {
      log(msg: string) { return `LOG: ${msg}`; }
    }

    class Service {
      constructor(private logger: Logger) {}
      run() { return this.logger.log('running'); }
    }

    container.register('logger', () => new Logger());
    container.register('service', (c) => new Service(c.resolve('logger')));

    const service = container.resolve<Service>('service');
    assert.strictEqual(service.run(), 'LOG: running');
  });

  it('should throw on unregistered service', () => {
    const container = new Container();

    assert.throws(() => {
      container.resolve('unknown');
    }, /not registered/);
  });

  it('should check if service is registered', () => {
    const container = new Container();

    container.register('service', () => ({}));

    assert.strictEqual(container.has('service'), true);
    assert.strictEqual(container.has('unknown'), false);
  });
});
