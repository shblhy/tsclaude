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

class BufferUtils {
  static fromString(str: string, encoding: BufferEncoding = 'utf-8'): Buffer {
    return Buffer.from(str, encoding);
  }

  static toString(buffer: Buffer, encoding: BufferEncoding = 'utf-8'): string {
    return buffer.toString(encoding);
  }

  static concat(buffers: Buffer[]): Buffer {
    return Buffer.concat(buffers);
  }

  static equals(buf1: Buffer, buf2: Buffer): boolean {
    return buf1.equals(buf2);
  }

  static length(buffer: Buffer): number {
    return buffer.length;
  }

  static slice(buffer: Buffer, start: number, end?: number): Buffer {
    return buffer.slice(start, end);
  }

  static toHex(buffer: Buffer): string {
    return buffer.toString('hex');
  }

  static fromHex(hex: string): Buffer {
    return Buffer.from(hex, 'hex');
  }

  static toBase64(buffer: Buffer): string {
    return buffer.toString('base64');
  }

  static fromBase64(base64: string): Buffer {
    return Buffer.from(base64, 'base64');
  }
}

async function runTests() {
  await test('should convert string to buffer', () => {
    const buffer = BufferUtils.fromString('hello');
    assert(buffer instanceof Buffer, 'Expected Buffer instance');
    assert(buffer.length === 5, 'Expected length 5');
  });

  await test('should convert buffer to string', () => {
    const buffer = Buffer.from('hello');
    const str = BufferUtils.toString(buffer);
    assert(str === 'hello', 'Expected "hello"');
  });

  await test('should concat buffers', () => {
    const buf1 = Buffer.from('hello');
    const buf2 = Buffer.from(' world');
    const result = BufferUtils.concat([buf1, buf2]);
    assert(BufferUtils.toString(result) === 'hello world', 'Expected "hello world"');
  });

  await test('should compare buffers', () => {
    const buf1 = Buffer.from('test');
    const buf2 = Buffer.from('test');
    const buf3 = Buffer.from('other');
    assert(BufferUtils.equals(buf1, buf2) === true, 'Expected equal');
    assert(BufferUtils.equals(buf1, buf3) === false, 'Expected not equal');
  });

  await test('should get buffer length', () => {
    const buffer = Buffer.from('hello');
    assert(BufferUtils.length(buffer) === 5, 'Expected length 5');
  });

  await test('should slice buffer', () => {
    const buffer = Buffer.from('hello world');
    const sliced = BufferUtils.slice(buffer, 0, 5);
    assert(BufferUtils.toString(sliced) === 'hello', 'Expected "hello"');
  });

  await test('should convert to hex', () => {
    const buffer = Buffer.from('hello');
    const hex = BufferUtils.toHex(buffer);
    assert(hex === '68656c6c6f', 'Expected hex string');
  });

  await test('should convert from hex', () => {
    const buffer = BufferUtils.fromHex('68656c6c6f');
    assert(BufferUtils.toString(buffer) === 'hello', 'Expected "hello"');
  });

  await test('should convert to base64', () => {
    const buffer = Buffer.from('hello');
    const base64 = BufferUtils.toBase64(buffer);
    assert(base64 === 'aGVsbG8=', 'Expected base64 string');
  });

  await test('should convert from base64', () => {
    const buffer = BufferUtils.fromBase64('aGVsbG8=');
    assert(BufferUtils.toString(buffer) === 'hello', 'Expected "hello"');
  });

  console.log('所有测试通过！');
}

runTests();
