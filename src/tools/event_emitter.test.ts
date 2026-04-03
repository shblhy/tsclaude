type EventHandler = (...args: any[]) => void;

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

class EventEmitter {
  private events: Map<string, EventHandler[]> = new Map();

  on(event: string, handler: EventHandler): void {
    if (!this.events.has(event)) {
      this.events.set(event, []);
    }
    this.events.get(event)!.push(handler);
  }

  off(event: string, handler: EventHandler): void {
    const handlers = this.events.get(event);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index !== -1) {
        handlers.splice(index, 1);
      }
    }
  }

  emit(event: string, ...args: any[]): void {
    const handlers = this.events.get(event);
    if (handlers) {
      for (const handler of handlers) {
        handler(...args);
      }
    }
  }

  once(event: string, handler: EventHandler): void {
    const wrapper = (...args: any[]) => {
      handler(...args);
      this.off(event, wrapper);
    };
    this.on(event, wrapper);
  }

  removeAllListeners(event: string): void {
    this.events.delete(event);
  }

  listenerCount(event: string): number {
    return this.events.get(event)?.length || 0;
  }
}

async function runTests() {
  await test('should register and emit events', () => {
    const emitter = new EventEmitter();
    let called = false;

    emitter.on('test', () => {
      called = true;
    });

    emitter.emit('test');
    assert(called === true, 'Expected handler to be called');
  });

  await test('should pass arguments to handlers', () => {
    const emitter = new EventEmitter();
    let result = 0;

    emitter.on('add', (a: number, b: number) => {
      result = a + b;
    });

    emitter.emit('add', 5, 3);
    assert(result === 8, 'Expected 8');
  });

  await test('should support multiple handlers', () => {
    const emitter = new EventEmitter();
    let count = 0;

    emitter.on('test', () => count++);
    emitter.on('test', () => count++);

    emitter.emit('test');
    assert(count === 2, 'Expected 2 calls');
  });

  await test('should remove specific handler', () => {
    const emitter = new EventEmitter();
    let count = 0;
    const handler = () => count++;

    emitter.on('test', handler);
    emitter.emit('test');
    assert(count === 1, 'Expected 1 call');

    emitter.off('test', handler);
    emitter.emit('test');
    assert(count === 1, 'Expected still 1 call');
  });

  await test('should support once listeners', () => {
    const emitter = new EventEmitter();
    let count = 0;

    emitter.once('test', () => count++);

    emitter.emit('test');
    emitter.emit('test');
    assert(count === 1, 'Expected only 1 call');
  });

  await test('should remove all listeners', () => {
    const emitter = new EventEmitter();
    let count = 0;

    emitter.on('test', () => count++);
    emitter.on('test', () => count++);

    emitter.removeAllListeners('test');
    emitter.emit('test');
    assert(count === 0, 'Expected no calls');
  });

  await test('should count listeners', () => {
    const emitter = new EventEmitter();

    emitter.on('test', () => {});
    emitter.on('test', () => {});

    assert(emitter.listenerCount('test') === 2, 'Expected 2 listeners');
    assert(emitter.listenerCount('other') === 0, 'Expected 0 listeners');
  });

  console.log('所有测试通过！');
}

runTests();
