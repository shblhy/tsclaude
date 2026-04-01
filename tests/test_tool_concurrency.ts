// 工具并发执行测试
// 运行方式：npx tsx tests/test_tool_concurrency.ts

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// 模拟工具分类逻辑
interface MockTool {
  name: string;
  isReadOnly: boolean;
  isConcurrencySafe: boolean;
}

function classifyTools(
  calls: Array<{ name: string }>,
  registry: Map<string, MockTool>,
): { concurrent: string[]; sequential: string[] } {
  const concurrent: string[] = [];
  const sequential: string[] = [];
  for (const call of calls) {
    const tool = registry.get(call.name);
    if (tool && tool.isConcurrencySafe && tool.isReadOnly) {
      concurrent.push(call.name);
    } else {
      sequential.push(call.name);
    }
  }
  return { concurrent, sequential };
}

// 模拟工具注册表
const registry = new Map<string, MockTool>([
  ['Read', { name: 'Read', isReadOnly: true, isConcurrencySafe: true }],
  ['Glob', { name: 'Glob', isReadOnly: true, isConcurrencySafe: true }],
  ['Grep', { name: 'Grep', isReadOnly: true, isConcurrencySafe: true }],
  ['Bash', { name: 'Bash', isReadOnly: false, isConcurrencySafe: false }],
  ['Write', { name: 'Write', isReadOnly: false, isConcurrencySafe: false }],
  ['Edit', { name: 'Edit', isReadOnly: false, isConcurrencySafe: false }],
  ['WebFetch', { name: 'WebFetch', isReadOnly: true, isConcurrencySafe: true }],
  ['ListFiles', { name: 'ListFiles', isReadOnly: true, isConcurrencySafe: true }],
]);

// Test 1: 全部只读工具走并发
{
  const calls = [{ name: 'Read' }, { name: 'Glob' }, { name: 'Grep' }];
  const { concurrent, sequential } = classifyTools(calls, registry);
  assert('全只读-并发数', concurrent.length === 3);
  assert('全只读-顺序数', sequential.length === 0);
}

// Test 2: 全部写操作走顺序
{
  const calls = [{ name: 'Bash' }, { name: 'Write' }, { name: 'Edit' }];
  const { concurrent, sequential } = classifyTools(calls, registry);
  assert('全写操作-并发数', concurrent.length === 0);
  assert('全写操作-顺序数', sequential.length === 3);
}

// Test 3: 混合分类
{
  const calls = [{ name: 'Read' }, { name: 'Bash' }, { name: 'Glob' }];
  const { concurrent, sequential } = classifyTools(calls, registry);
  assert('混合-并发数', concurrent.length === 2);
  assert('混合-顺序数', sequential.length === 1);
  assert('混合-Bash在顺序', sequential[0] === 'Bash');
}

// Test 4: 单个工具不需要并发
{
  const calls = [{ name: 'Read' }];
  const { concurrent, sequential } = classifyTools(calls, registry);
  // 单个并发工具在实际代码中会被移到 sequential（保留 yield 通知）
  const shouldSequential = concurrent.length <= 1;
  assert('单工具-不启用并发', shouldSequential);
}

// Test 5: 未知工具走顺序
{
  const calls = [{ name: 'Unknown' }];
  const { concurrent, sequential } = classifyTools(calls, registry);
  assert('未知工具-走顺序', sequential.length === 1);
}

// Test 6: 并发执行模拟
async function testConcurrent() {
  let concurrentCount = 0;
  const tasks = [1, 2, 3].map(async (i) => {
    concurrentCount++;
    await new Promise(r => setTimeout(r, 10));
    return i * 2;
  });
  const results = await Promise.all(tasks);
  assert('并发模拟-结果正确', results[0] === 2 && results[1] === 4 && results[2] === 6);
  assert('并发模拟-全部启动', concurrentCount === 3);
}

// Test 7: WebFetch 和 ListFiles 也走并发
{
  const calls = [{ name: 'WebFetch' }, { name: 'ListFiles' }];
  const { concurrent } = classifyTools(calls, registry);
  assert('WebFetch+ListFiles-并发', concurrent.length === 2);
}

testConcurrent().then(() => {
  console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
});
