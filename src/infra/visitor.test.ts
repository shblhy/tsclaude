import { Visitor } from './visitor';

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

interface Node {
  accept(visitor: Visitor<Node>): void;
}

class NumberNode implements Node {
  constructor(public value: number) {}
  accept(visitor: Visitor<Node>): void {
    visitor.visit(this);
  }
}

class StringNode implements Node {
  constructor(public value: string) {}
  accept(visitor: Visitor<Node>): void {
    visitor.visit(this);
  }
}

async function testVisitor() {
  const results: string[] = [];

  const visitor = new Visitor<Node>({
    visit: (node: Node) => {
      if (node instanceof NumberNode) {
        results.push(`num:${node.value}`);
      } else if (node instanceof StringNode) {
        results.push(`str:${node.value}`);
      }
    }
  });

  const nodes: Node[] = [
    new NumberNode(1),
    new StringNode('hello'),
    new NumberNode(2)
  ];

  for (const node of nodes) {
    node.accept(visitor);
  }

  assert(
    JSON.stringify(results) === JSON.stringify(['num:1', 'str:hello', 'num:2']),
    'visitor failed'
  );
}

async function main() {
  await test('should visit nodes', testVisitor);
  console.log('All tests passed!');
}

main();
