import { MessageValidator } from './message_validator';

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
  const validator = new MessageValidator();

  await test('should validate correct user message', () => {
    const msg = { role: 'user' as const, content: 'Hello' };
    const result = validator.validate(msg);
    assert(result.isValid, 'Should be valid');
    assert(result.errors.length === 0, 'Should have no errors');
  });

  await test('should reject empty content', () => {
    const msg = { role: 'user' as const, content: '' };
    const result = validator.validate(msg);
    assert(!result.isValid, 'Should be invalid');
    assert(result.errors.length > 0, 'Should have errors');
  });

  await test('should reject invalid role', () => {
    const msg = { role: 'invalid' as any, content: 'test' };
    const result = validator.validate(msg);
    assert(!result.isValid, 'Should be invalid');
  });

  await test('should validate message array', () => {
    const messages = [
      { role: 'user' as const, content: 'Hello' },
      { role: 'assistant' as const, content: 'Hi' },
    ];
    const result = validator.validateArray(messages);
    assert(result.isValid, 'Should be valid');
  });

  await test('should detect role alternation issues', () => {
    const messages = [
      { role: 'user' as const, content: 'Hello' },
      { role: 'user' as const, content: 'Again' },
    ];
    const result = validator.validateArray(messages);
    assert(!result.isValid, 'Should be invalid');
    assert(result.errors.some(e => e.includes('alternation')), 'Should mention alternation');
  });

  await test('should validate content blocks', () => {
    const msg = {
      role: 'user' as const,
      content: [{ type: 'text', text: 'Hello' }],
    };
    const result = validator.validate(msg);
    assert(result.isValid, 'Should be valid');
  });

  console.log('✅ All tests passed');
}

main();
