/**
 * 代码块提取器测试
 * 从 Markdown 文本中提取代码块（带语言标识和内容）
 *
 * 运行方式：npx tsx tests/test_code_block_extractor.ts
 */
import {
  CodeBlockExtractor,
  type CodeBlock,
} from '../src/services/code_block_extractor.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

function runTests() {
  // 测试 1：提取单个代码块
  {
    const text = '这是文本\n```js\nconsole.log("hello");\n```\n更多文本';
    const blocks = CodeBlockExtractor.extract(text);
    assert('单块-数量1', blocks.length === 1, `len=${blocks.length}`);
    assert('单块-语言js', blocks[0].language === 'js', `lang=${blocks[0].language}`);
    assert('单块-内容正确', blocks[0].code.includes('console.log'), `code=${blocks[0].code}`);
  }

  // 测试 2：提取多个代码块
  {
    const text = '```python\nprint("a")\n```\n文本\n```bash\nls -la\n```';
    const blocks = CodeBlockExtractor.extract(text);
    assert('多块-数量2', blocks.length === 2, `len=${blocks.length}`);
    assert('多块-第一个python', blocks[0].language === 'python');
    assert('多块-第二个bash', blocks[1].language === 'bash');
  }

  // 测试 3：无语言标识的代码块
  {
    const text = '```\nplain code\n```';
    const blocks = CodeBlockExtractor.extract(text);
    assert('无语言-数量1', blocks.length === 1);
    assert('无语言-language为空', blocks[0].language === '', `lang=${blocks[0].language}`);
  }

  // 测试 4：空文本返回空数组
  {
    const blocks = CodeBlockExtractor.extract('');
    assert('空文本-空数组', blocks.length === 0);
  }

  // 测试 5：无代码块的文本
  {
    const text = '这是普通文本，没有代码块。';
    const blocks = CodeBlockExtractor.extract(text);
    assert('无代码块-空数组', blocks.length === 0);
  }

  // 测试 6：未闭合的代码块（忽略）
  {
    const text = '```js\nunclosed code';
    const blocks = CodeBlockExtractor.extract(text);
    assert('未闭合-忽略', blocks.length === 0, `len=${blocks.length}`);
  }

  // 测试 7：代码块中包含空行
  {
    const text = '```ts\nline1\n\nline3\n```';
    const blocks = CodeBlockExtractor.extract(text);
    assert('空行-保留', blocks[0].code.includes('\n\n'), `code=${blocks[0].code}`);
  }

  // 测试 8：extractFirst 只返回第一个
  {
    const text = '```js\nfirst\n```\n```py\nsecond\n```';
    const first = CodeBlockExtractor.extractFirst(text);
    assert('extractFirst-非空', first !== undefined);
    assert('extractFirst-是第一个', first?.language === 'js', `lang=${first?.language}`);
  }

  // 测试 9：extractByLanguage 过滤语言
  {
    const text = '```js\na\n```\n```py\nb\n```\n```js\nc\n```';
    const jsBlocks = CodeBlockExtractor.extractByLanguage(text, 'js');
    assert('按语言-数量2', jsBlocks.length === 2, `len=${jsBlocks.length}`);
    assert('按语言-都是js', jsBlocks.every(b => b.language === 'js'));
  }

  // 测试 10：代码块索引记录
  {
    const text = '前文\n```js\ncode1\n```\n中间\n```py\ncode2\n```';
    const blocks = CodeBlockExtractor.extract(text);
    assert('索引-第一个index=0', blocks[0].index === 0);
    assert('索引-第二个index=1', blocks[1].index === 1);
  }

  console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
