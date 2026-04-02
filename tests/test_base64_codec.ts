/**
 * Base64 编码解码器测试
 * 字符串与 Base64 互转
 *
 * 运行方式：npx tsx tests/test_base64_codec.ts
 */
import {
  Base64Codec,
} from '../src/services/base64_codec.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

function runTests() {
  // 测试 1：基础编码
  {
    const encoded = Base64Codec.encode('hello');
    assert('编码-非空', encoded.length > 0, `encoded=${encoded}`);
  }

  // 测试 2：基础解码
  {
    const decoded = Base64Codec.decode('aGVsbG8=');
    assert('解码-hello', decoded === 'hello', `decoded=${decoded}`);
  }

  // 测试 3：往返转换
  {
    const original = 'Hello, World!';
    const encoded = Base64Codec.encode(original);
    const decoded = Base64Codec.decode(encoded);
    assert('往返-相同', decoded === original, `decoded=${decoded}`);
  }

  // 测试 4：中文编码解码
  {
    const original = '你好世界';
    const encoded = Base64Codec.encode(original);
    const decoded = Base64Codec.decode(encoded);
    assert('中文-往返', decoded === original, `decoded=${decoded}`);
  }

  // 测试 5：空字符串
  {
    const encoded = Base64Codec.encode('');
    const decoded = Base64Codec.decode(encoded);
    assert('空字符串-编码', encoded === '', `encoded=${encoded}`);
    assert('空字符串-解码', decoded === '', `decoded=${decoded}`);
  }

  // 测试 6：特殊字符
  {
    const original = '!@#$%^&*()_+-=[]{}|;:\'",.<>?/\\';
    const encoded = Base64Codec.encode(original);
    const decoded = Base64Codec.decode(encoded);
    assert('特殊字符-往返', decoded === original, `decoded=${decoded}`);
  }

  // 测试 7：长文本
  {
    const original = 'a'.repeat(1000);
    const encoded = Base64Codec.encode(original);
    const decoded = Base64Codec.decode(encoded);
    assert('长文本-长度1000', decoded.length === 1000);
    assert('长文本-内容正确', decoded === original);
  }

  // 测试 8：URL 安全编码（可选）
  {
    const original = 'test+data/with=padding';
    const encoded = Base64Codec.encodeUrlSafe(original);
    const decoded = Base64Codec.decodeUrlSafe(encoded);
    assert('URL安全-往返', decoded === original, `decoded=${decoded}`);
    assert('URL安全-无+/', !encoded.includes('+') && !encoded.includes('/'), `encoded=${encoded}`);
  }

  // 测试 9：isValidBase64 验证
  {
    assert('验证-有效', Base64Codec.isValidBase64('aGVsbG8='));
    assert('验证-无效', !Base64Codec.isValidBase64('not valid!'));
  }

  // 测试 10：Emoji 编码解码
  {
    const original = '😀😃😄😁';
    const encoded = Base64Codec.encode(original);
    const decoded = Base64Codec.decode(encoded);
    assert('Emoji-往返', decoded === original, `decoded=${decoded}`);
  }

  console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
