/**
 * 压缩预算管理器测试
 * 根据 token 使用率决定何时触发上下文压缩
 *
 * 运行方式：npx tsx tests/test_compaction_budget.ts
 */
import {
  CompactionBudgetManager,
  type CompactionDecision,
  type BudgetSnapshot,
} from '../src/services/compaction_budget.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

function runTests() {
  // 测试 1：低使用率不触发压缩
  {
    const mgr = new CompactionBudgetManager({ maxTokens: 100_000, threshold: 0.8 });
    mgr.update(20_000); // 20%
    const decision = mgr.evaluate();
    assert('低使用率-不压缩', decision.shouldCompact === false, `should=${decision.shouldCompact}`);
  }

  // 测试 2：超过阈值触发压缩
  {
    const mgr = new CompactionBudgetManager({ maxTokens: 100_000, threshold: 0.8 });
    mgr.update(85_000); // 85%
    const decision = mgr.evaluate();
    assert('超阈值-应压缩', decision.shouldCompact === true, `should=${decision.shouldCompact}`);
    assert('超阈值-有原因', decision.reason !== undefined && decision.reason.length > 0);
  }

  // 测试 3：恰好在阈值边界
  {
    const mgr = new CompactionBudgetManager({ maxTokens: 100_000, threshold: 0.8 });
    mgr.update(80_000); // 恰好 80%
    const decision = mgr.evaluate();
    // 恰好等于阈值应触发
    assert('边界-恰好等于阈值触发', decision.shouldCompact === true, `should=${decision.shouldCompact}`);
  }

  // 测试 4：getSnapshot 返回当前状态
  {
    const mgr = new CompactionBudgetManager({ maxTokens: 200_000 });
    mgr.update(60_000);
    const snap: BudgetSnapshot = mgr.getSnapshot();
    assert('快照-usedTokens', snap.usedTokens === 60_000, `used=${snap.usedTokens}`);
    assert('快照-maxTokens', snap.maxTokens === 200_000, `max=${snap.maxTokens}`);
    assert('快照-usageRatio', Math.abs(snap.usageRatio - 0.3) < 0.001, `ratio=${snap.usageRatio}`);
  }

  // 测试 5：reset 后恢复初始状态
  {
    const mgr = new CompactionBudgetManager({ maxTokens: 100_000, threshold: 0.8 });
    mgr.update(90_000);
    mgr.reset();
    const snap = mgr.getSnapshot();
    assert('reset-usedTokens归零', snap.usedTokens === 0, `used=${snap.usedTokens}`);
    const decision = mgr.evaluate();
    assert('reset-不压缩', decision.shouldCompact === false);
  }

  // 测试 6：预估剩余 turns（基于平均 token 消耗）
  {
    const mgr = new CompactionBudgetManager({ maxTokens: 100_000, threshold: 0.9 });
    // 模拟 5 轮对话，每轮约 5000 tokens
    for (let i = 1; i <= 5; i++) {
      mgr.update(i * 5_000);
    }
    const snap = mgr.getSnapshot();
    // 已用 25000，剩余 75000，平均每轮 5000，约还剩 15 轮
    assert('预估轮数-正数', (snap.estimatedTurnsLeft ?? 0) > 0);
    assert('预估轮数-合理范围', (snap.estimatedTurnsLeft ?? 0) >= 10, `est=${snap.estimatedTurnsLeft}`);
  }

  // 测试 7：强制压缩（forceCompact）覆盖阈值检查
  {
    const mgr = new CompactionBudgetManager({ maxTokens: 100_000, threshold: 0.9 });
    mgr.update(10_000); // 只用了 10%
    mgr.forceCompact();
    const decision = mgr.evaluate();
    assert('强制压缩-触发', decision.shouldCompact === true, `should=${decision.shouldCompact}`);
    assert('强制压缩-原因包含force', (decision.reason ?? '').includes('force') || (decision.reason ?? '').includes('强制'));
  }

  // 测试 8：压缩后标记 lastCompactedAt
  {
    const mgr = new CompactionBudgetManager({ maxTokens: 100_000 });
    mgr.update(85_000);
    const before = mgr.getSnapshot().lastCompactedAt;
    mgr.recordCompaction(30_000); // 压缩后剩余 30000
    const after = mgr.getSnapshot();
    assert('压缩记录-时间戳更新', after.lastCompactedAt !== before);
    assert('压缩记录-used更新', after.usedTokens === 30_000, `used=${after.usedTokens}`);
  }

  // 测试 9：多次 update 是累加还是覆盖（覆盖模式）
  {
    const mgr = new CompactionBudgetManager({ maxTokens: 100_000 });
    mgr.update(10_000);
    mgr.update(50_000); // 覆盖
    const snap = mgr.getSnapshot();
    assert('update-覆盖模式', snap.usedTokens === 50_000, `used=${snap.usedTokens}`);
  }

  // 测试 10：自定义阈值（低阈值 0.5）
  {
    const mgr = new CompactionBudgetManager({ maxTokens: 100_000, threshold: 0.5 });
    mgr.update(55_000); // 55%
    const decision = mgr.evaluate();
    assert('低阈值-55%触发', decision.shouldCompact === true, `should=${decision.shouldCompact}`);
  }

  console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
