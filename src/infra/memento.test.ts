import { Memento } from './memento';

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

class Editor {
  private content = '';

  setContent(content: string): void {
    this.content = content;
  }

  getContent(): string {
    return this.content;
  }

  save(): Memento<string> {
    return new Memento(this.content);
  }

  restore(memento: Memento<string>): void {
    this.content = memento.getState();
  }
}

async function testMemento() {
  const editor = new Editor();

  editor.setContent('v1');
  const save1 = editor.save();

  editor.setContent('v2');
  const save2 = editor.save();

  editor.setContent('v3');
  assert(editor.getContent() === 'v3', 'current should be v3');

  editor.restore(save2);
  assert(editor.getContent() === 'v2', 'restored to v2');

  editor.restore(save1);
  assert(editor.getContent() === 'v1', 'restored to v1');
}

async function main() {
  await test('should save and restore state', testMemento);
  console.log('All tests passed!');
}

main();
