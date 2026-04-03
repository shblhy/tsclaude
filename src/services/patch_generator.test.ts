import { PatchGenerator } from './patch_generator';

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
  await test('should generate patch for simple change', () => {
    const gen = new PatchGenerator();
    const oldContent = 'line1\nline2\nline3';
    const newContent = 'line1\nmodified\nline3';

    const patch = gen.generate('test.txt', oldContent, newContent);
    assert(patch.includes('--- test.txt'), 'Should have old file marker');
    assert(patch.includes('+++ test.txt'), 'Should have new file marker');
    assert(patch.includes('-line2'), 'Should show deletion');
    assert(patch.includes('+modified'), 'Should show addition');
  });

  await test('should handle no changes', () => {
    const gen = new PatchGenerator();
    const content = 'line1\nline2';

    const patch = gen.generate('test.txt', content, content);
    assert(patch === '', 'Should return empty for no changes');
  });

  await test('should generate unified diff format', () => {
    const gen = new PatchGenerator();
    const oldContent = 'a\nb\nc';
    const newContent = 'a\nx\nc';

    const patch = gen.generate('file.txt', oldContent, newContent);
    assert(patch.includes('@@'), 'Should have hunk header');
  });

  await test('should handle file creation', () => {
    const gen = new PatchGenerator();
    const patch = gen.generate('new.txt', '', 'line1\nline2');

    assert(patch.includes('--- /dev/null'), 'Should show null for old');
    assert(patch.includes('+line1'), 'Should show additions');
  });

  await test('should handle file deletion', () => {
    const gen = new PatchGenerator();
    const patch = gen.generate('old.txt', 'line1\nline2', '');

    assert(patch.includes('+++ /dev/null'), 'Should show null for new');
    assert(patch.includes('-line1'), 'Should show deletions');
  });

  await test('should include context lines', () => {
    const gen = new PatchGenerator({ context: 1 });
    const oldContent = 'a\nb\nc\nd\ne';
    const newContent = 'a\nb\nx\nd\ne';

    const patch = gen.generate('test.txt', oldContent, newContent);
    assert(patch.includes(' b'), 'Should include context before');
    assert(patch.includes(' d'), 'Should include context after');
  });

  console.log('✅ All tests passed');
}

main();
