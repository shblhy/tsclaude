import { createHash, createHmac } from 'crypto';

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

async function runTests() {
  await test('should compute MD5 hash', () => {
    const hash = createHash('md5').update('hello').digest('hex');
    assert(hash === '5d41402abc4b2a76b9719d911017c592', 'Expected MD5 hash');
  });

  await test('should compute SHA1 hash', () => {
    const hash = createHash('sha1').update('hello').digest('hex');
    assert(hash === 'aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d', 'Expected SHA1 hash');
  });

  await test('should compute SHA256 hash', () => {
    const hash = createHash('sha256').update('hello').digest('hex');
    assert(
      hash === '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824',
      'Expected SHA256 hash'
    );
  });

  await test('should compute SHA512 hash', () => {
    const hash = createHash('sha512').update('hello').digest('hex');
    assert(hash.length === 128, 'Expected 128 character SHA512 hash');
  });

  await test('should compute HMAC', () => {
    const hmac = createHmac('sha256', 'secret').update('hello').digest('hex');
    assert(hmac.length === 64, 'Expected 64 character HMAC');
  });

  await test('should support different HMAC algorithms', () => {
    const hmacMd5 = createHmac('md5', 'key').update('data').digest('hex');
    const hmacSha1 = createHmac('sha1', 'key').update('data').digest('hex');
    assert(hmacMd5.length === 32, 'Expected MD5 HMAC');
    assert(hmacSha1.length === 40, 'Expected SHA1 HMAC');
  });

  await test('should produce consistent hashes', () => {
    const hash1 = createHash('sha256').update('test').digest('hex');
    const hash2 = createHash('sha256').update('test').digest('hex');
    assert(hash1 === hash2, 'Expected consistent hashes');
  });

  console.log('所有测试通过！');
}

runTests();
