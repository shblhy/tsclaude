// WebFetch 工具测试
// 运行方式：npx tsx tests/test_webfetch_tool.ts

import { WebFetchTool } from '../src/tools/web_fetch_tool.js';

const tool = new WebFetchTool();

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

async function resolve(r: any): Promise<{ content: string; isError: boolean }> {
  if (r && typeof r.then === 'function') return await r;
  return r;
}

async function main() {
  // Test 1: 缺少 url 参数
  {
    const r = await resolve(tool.execute({ url: '', prompt: 'test' }));
    assert('空url-报错', r.isError);
  }

  // Test 2: 非法 URL
  {
    const r = await resolve(tool.execute({ url: 'not-a-url', prompt: 'test' }));
    assert('非法url-报错', r.isError);
  }

  // Test 3: schema 正确
  {
    const schema = tool.inputSchema as any;
    assert('schema-有url', !!schema.properties.url);
    assert('schema-有prompt', !!schema.properties.prompt);
    assert('schema-required', schema.required.includes('url'));
  }

  // Test 4: 工具属性
  {
    assert('name正确', tool.name === 'WebFetch');
    assert('只读工具', tool.isReadOnly());
    assert('描述不为空', tool.description.length > 0);
  }

  // Test 5: describeAction
  {
    const desc = tool.describeAction!({ url: 'https://example.com/page', prompt: 'get title' });
    assert('describeAction-包含url', desc.includes('example.com'));
  }

  // Test 6: 实际抓取 (httpbin 或跳过)
  {
    try {
      const r = await resolve(tool.execute({ url: 'https://httpbin.org/html', prompt: '返回页面标题' }));
      if (!r.isError) {
        assert('实际抓取-成功', r.content.length > 0);
        assert('实际抓取-有内容', r.content.includes('Herman') || r.content.length > 50);
      } else {
        console.log(`  skip 实际抓取（网络不可用）: ${r.content.slice(0, 60)}`);
      }
    } catch {
      console.log('  skip 实际抓取（异常）');
    }
  }

  console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
}

main();
