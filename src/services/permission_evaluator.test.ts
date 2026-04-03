import { PermissionEvaluator } from './permission_evaluator';

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}: ${e.message}`);
    process.exit(1);
  }
}

function assert(condition: boolean, msg: string) {
  if (!condition) throw new Error(msg);
}

async function main() {
  await test('should allow when no rules', () => {
    const evaluator = new PermissionEvaluator({ allow: [], deny: [] });
    const result = evaluator.evaluate('Read', '/test.ts');
    assert(result.decision === 'ask', 'Should ask by default');
  });

  await test('should allow when tool in allow list', () => {
    const evaluator = new PermissionEvaluator({ allow: ['Read'], deny: [] });
    const result = evaluator.evaluate('Read', '/test.ts');
    assert(result.decision === 'allow', 'Should allow');
  });

  await test('should deny when tool in deny list', () => {
    const evaluator = new PermissionEvaluator({ allow: [], deny: ['Write'] });
    const result = evaluator.evaluate('Write', '/test.ts');
    assert(result.decision === 'deny', 'Should deny');
  });

  await test('should deny override allow', () => {
    const evaluator = new PermissionEvaluator({ allow: ['Write'], deny: ['Write'] });
    const result = evaluator.evaluate('Write', '/test.ts');
    assert(result.decision === 'deny', 'Deny should override allow');
  });

  await test('should support wildcard allow', () => {
    const evaluator = new PermissionEvaluator({ allow: ['*'], deny: [] });
    const result = evaluator.evaluate('AnyTool', '/test.ts');
    assert(result.decision === 'allow', 'Should allow with wildcard');
  });

  await test('should support pattern matching', () => {
    const evaluator = new PermissionEvaluator({ allow: ['Read:/src/*'], deny: [] });
    const r1 = evaluator.evaluate('Read', '/src/test.ts');
    const r2 = evaluator.evaluate('Read', '/other/test.ts');
    assert(r1.decision === 'allow', 'Should allow matching path');
    assert(r2.decision === 'ask', 'Should ask for non-matching path');
  });

  await test('should provide reason', () => {
    const evaluator = new PermissionEvaluator({ allow: ['Read'], deny: [] });
    const result = evaluator.evaluate('Read', '/test.ts');
    assert(result.reason.toLowerCase().includes('allow'), 'Should include reason');
  });

  console.log('✅ All tests passed');
}

main();
