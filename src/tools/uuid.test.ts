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

class UUID {
  v4(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  validate(uuid: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(uuid);
  }

  nil(): string {
    return '00000000-0000-0000-0000-000000000000';
  }
}

async function runTests() {
  const uuid = new UUID();

  await test('should generate valid UUID v4', () => {
    const id = uuid.v4();
    assert(uuid.validate(id), 'Expected valid UUID');
    assert(id.length === 36, 'Expected 36 characters');
    assert(id.charAt(14) === '4', 'Expected version 4');
  });

  await test('should generate unique UUIDs', () => {
    const id1 = uuid.v4();
    const id2 = uuid.v4();
    assert(id1 !== id2, 'Expected different UUIDs');
  });

  await test('should validate UUIDs', () => {
    assert(uuid.validate('550e8400-e29b-41d4-a716-446655440000'), 'Expected valid UUID');
    assert(uuid.validate('invalid') === false, 'Expected invalid UUID');
    assert(uuid.validate('550e8400-e29b-41d4-a716') === false, 'Expected invalid short UUID');
  });

  await test('should return nil UUID', () => {
    const nil = uuid.nil();
    assert(nil === '00000000-0000-0000-0000-000000000000', 'Expected nil UUID');
    assert(uuid.validate(nil), 'Expected valid nil UUID');
  });

  console.log('所有测试通过！');
}

runTests();
