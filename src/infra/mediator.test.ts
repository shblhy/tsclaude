import { Mediator } from './mediator';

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

class Component {
  constructor(private name: string, private mediator: Mediator) {}

  send(message: string): void {
    this.mediator.notify(this.name, message);
  }
}

async function testMediator() {
  const messages: string[] = [];

  const mediator = new Mediator((sender: string, message: string) => {
    messages.push(`${sender}: ${message}`);
  });

  const comp1 = new Component('A', mediator);
  const comp2 = new Component('B', mediator);

  comp1.send('hello');
  comp2.send('world');

  assert(messages[0] === 'A: hello', 'first message mismatch');
  assert(messages[1] === 'B: world', 'second message mismatch');
}

async function main() {
  await test('should mediate communication', testMediator);
  console.log('All tests passed!');
}

main();
