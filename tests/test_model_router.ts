/**
 * 多模型路由器测试
 * 测试根据任务复杂度自动选择合适的模型
 *
 * 运行方式：npx tsx tests/test_model_router.ts
 */
import {
  ModelRouter,
  routeToModel,
  type ModelTier,
  type RoutingDecision,
} from '../src/services/model_router.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// 测试 1：简单问候 → haiku
{
  const decision = routeToModel('你好');
  assert('简单问候-haiku', decision.tier === 'haiku', `tier: ${decision.tier}`);
}

// 测试 2：代码重构任务 → sonnet 或更高
{
  const decision = routeToModel('请帮我重构这个复杂的认证系统，需要考虑安全性、性能和可维护性');
  assert('复杂重构-sonnet+', decision.tier !== 'haiku', `tier: ${decision.tier}`);
}

// 测试 3：简单文件读取 → haiku
{
  const decision = routeToModel('读取 config.json 文件内容');
  assert('简单读取-haiku或sonnet', ['haiku', 'sonnet'].includes(decision.tier),
    `tier: ${decision.tier}`);
}

// 测试 4：架构设计任务 → opus
{
  const decision = routeToModel(
    '请帮我设计一个分布式微服务架构，需要处理每秒百万级请求，' +
    '包含服务发现、负载均衡、熔断降级、链路追踪、日志聚合等全套方案'
  );
  assert('架构设计-高级模型', ['sonnet', 'opus'].includes(decision.tier), `tier: ${decision.tier}`);
}

// 测试 5：决策包含模型名称
{
  const decision = routeToModel('帮我修个 bug');
  assert('决策-有模型名', typeof decision.model === 'string' && decision.model.length > 0,
    `model: ${decision.model}`);
}

// 测试 6：决策包含原因
{
  const decision = routeToModel('解释一下 TypeScript 泛型');
  assert('决策-有原因', typeof decision.reason === 'string' && decision.reason.length > 0,
    `reason: ${decision.reason}`);
}

// 测试 7：决策包含复杂度分数
{
  const simple = routeToModel('hi');
  const complex = routeToModel('请分析这个系统的整体架构，找出性能瓶颈，提供详细的优化方案，包括代码示例');
  assert('复杂度-简单分数低', simple.complexityScore < complex.complexityScore,
    `simple: ${simple.complexityScore}, complex: ${complex.complexityScore}`);
}

// 测试 8：ModelRouter 可以指定可用模型
{
  const router = new ModelRouter({
    haiku: 'claude-haiku-4-5',
    sonnet: 'claude-sonnet-4-5',
    opus: 'claude-opus-4-5',
  });
  const decision = router.route('简单查询');
  assert('自定义模型-有效', decision.model.startsWith('claude-'), `model: ${decision.model}`);
}

// 测试 9：forceModel 覆盖自动路由
{
  const router = new ModelRouter();
  const decision = router.route('复杂架构设计需要最强模型', { forceModel: 'haiku' });
  assert('forceModel-覆盖路由', decision.tier === 'haiku', `tier: ${decision.tier}`);
  assert('forceModel-有强制标记', decision.forced === true, `forced: ${decision.forced}`);
}

// 测试 10：分析 token 数影响路由（长输入 → 更强模型）
{
  const shortQuery = '修 bug';
  const longQuery = '请详细分析以下代码的所有潜在问题：'.repeat(50);
  const shortDecision = routeToModel(shortQuery);
  const longDecision = routeToModel(longQuery);
  // 长输入的复杂度分数应更高
  assert('长输入-复杂度更高', longDecision.complexityScore >= shortDecision.complexityScore,
    `short: ${shortDecision.complexityScore}, long: ${longDecision.complexityScore}`);
}

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
