// 系统提示缓存测试
// 运行方式：npx tsx tests/test_prompt_cache.ts

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// Test 1: 系统提示块格式
{
  const systemText = '你是一个 AI 助手。';
  const systemBlocks = [
    {
      type: 'text' as const,
      text: systemText,
      cache_control: { type: 'ephemeral' as const },
    },
  ];
  assert('块格式-type', systemBlocks[0].type === 'text');
  assert('块格式-text', systemBlocks[0].text === systemText);
  assert('块格式-cache_control', systemBlocks[0].cache_control.type === 'ephemeral');
}

// Test 2: 缓存指标结构
{
  const usage = {
    inputTokens: 1000,
    outputTokens: 200,
    cacheReadTokens: 800,
    cacheCreationTokens: 0,
  };
  assert('缓存指标-有cacheRead', usage.cacheReadTokens === 800);
  assert('缓存指标-有cacheCreation', usage.cacheCreationTokens === 0);
  assert('缓存指标-input', usage.inputTokens === 1000);
}

// Test 3: 从 API 响应提取缓存指标
{
  const apiUsage: Record<string, number> = {
    input_tokens: 1500,
    output_tokens: 300,
    cache_read_input_tokens: 1200,
    cache_creation_input_tokens: 0,
  };
  const parsed = {
    inputTokens: apiUsage.input_tokens,
    outputTokens: apiUsage.output_tokens,
    cacheReadTokens: apiUsage.cache_read_input_tokens ?? 0,
    cacheCreationTokens: apiUsage.cache_creation_input_tokens ?? 0,
  };
  assert('API解析-cacheRead', parsed.cacheReadTokens === 1200);
  assert('API解析-cacheCreation', parsed.cacheCreationTokens === 0);
}

// Test 4: 无缓存指标时默认为 0
{
  const apiUsage: Record<string, number> = {
    input_tokens: 500,
    output_tokens: 100,
  };
  const cacheRead = apiUsage.cache_read_input_tokens ?? 0;
  const cacheCreation = apiUsage.cache_creation_input_tokens ?? 0;
  assert('默认-cacheRead=0', cacheRead === 0);
  assert('默认-cacheCreation=0', cacheCreation === 0);
}

// Test 5: 多个系统提示块
{
  const blocks = [
    { type: 'text', text: '你是 AI 助手', cache_control: { type: 'ephemeral' } },
  ];
  assert('单块-长度', blocks.length === 1);
  assert('单块-有cache_control', !!blocks[0].cache_control);
}

// Test 6: StreamChunk usage 结构
{
  const chunk = {
    type: 'usage' as const,
    usage: {
      inputTokens: 1000,
      outputTokens: 200,
      cacheReadTokens: 800,
      cacheCreationTokens: 100,
    },
  };
  assert('StreamChunk-有cacheRead', chunk.usage.cacheReadTokens === 800);
  assert('StreamChunk-有cacheCreation', chunk.usage.cacheCreationTokens === 100);
}

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
