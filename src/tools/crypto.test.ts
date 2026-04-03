import { test } from 'node:test';
import assert from 'node:assert';
import { Crypto } from './crypto.js';

(async () => {
  await test('应该加密和解密', () => {
    const crypto = new Crypto('secret-key-12345');

    const encrypted = crypto.encrypt('Hello World');
    const decrypted = crypto.decrypt(encrypted);

    assert.strictEqual(decrypted, 'Hello World');
  });

  await test('应该处理空字符串', () => {
    const crypto = new Crypto('secret-key');

    const encrypted = crypto.encrypt('');
    const decrypted = crypto.decrypt(encrypted);

    assert.strictEqual(decrypted, '');
  });

  await test('应该处理长文本', () => {
    const crypto = new Crypto('secret-key');
    const text = 'a'.repeat(1000);

    const encrypted = crypto.encrypt(text);
    const decrypted = crypto.decrypt(encrypted);

    assert.strictEqual(decrypted, text);
  });

  await test('应该处理特殊字符', () => {
    const crypto = new Crypto('secret-key');
    const text = '你好世界!@#$%^&*()';

    const encrypted = crypto.encrypt(text);
    const decrypted = crypto.decrypt(encrypted);

    assert.strictEqual(decrypted, text);
  });

  console.log('✅ All tests passed');
})();
