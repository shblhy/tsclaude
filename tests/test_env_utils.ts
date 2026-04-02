/**
 * 测试：环境变量工具与 AbortSignal 组合器
 *
 * 对应 Claude Code 的 envUtils.ts + envValidation.ts + combinedAbortSignal.ts
 *
 * 运行方式：npx tsx tests/test_env_utils.ts
 */
import {
  isEnvTruthy,
  isEnvDefinedFalsy,
  validateBoundedIntEnvVar,
  createCombinedAbortSignal,
} from '../src/infra/env_utils.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

async function run() {
  // ============================================================
  // Test 1: isEnvTruthy
  // ============================================================
  {
    test('truthy: "1"', isEnvTruthy('1'));
    test('truthy: "true"', isEnvTruthy('true'));
    test('truthy: "TRUE"', isEnvTruthy('TRUE'));
    test('truthy: "yes"', isEnvTruthy('yes'));
    test('truthy: "on"', isEnvTruthy('on'));
    test('truthy: true', isEnvTruthy(true));

    test('not truthy: undefined', !isEnvTruthy(undefined));
    test('not truthy: ""', !isEnvTruthy(''));
    test('not truthy: "0"', !isEnvTruthy('0'));
    test('not truthy: "false"', !isEnvTruthy('false'));
    test('not truthy: false', !isEnvTruthy(false));
    test('not truthy: "no"', !isEnvTruthy('no'));
    test('not truthy: "random"', !isEnvTruthy('random'));
  }

  // ============================================================
  // Test 2: isEnvDefinedFalsy
  // ============================================================
  {
    test('falsy: "0"', isEnvDefinedFalsy('0'));
    test('falsy: "false"', isEnvDefinedFalsy('false'));
    test('falsy: "FALSE"', isEnvDefinedFalsy('FALSE'));
    test('falsy: "no"', isEnvDefinedFalsy('no'));
    test('falsy: "off"', isEnvDefinedFalsy('off'));
    test('falsy: false', isEnvDefinedFalsy(false));

    test('not falsy: undefined', !isEnvDefinedFalsy(undefined));
    test('not falsy: ""', !isEnvDefinedFalsy(''));
    test('not falsy: "1"', !isEnvDefinedFalsy('1'));
    test('not falsy: "true"', !isEnvDefinedFalsy('true'));
    test('not falsy: "random"', !isEnvDefinedFalsy('random'));
  }

  // ============================================================
  // Test 3: validateBoundedIntEnvVar 未设置
  // ============================================================
  {
    const result = validateBoundedIntEnvVar('TEST', undefined, 100, 1000);
    test('未设置使用默认值', result.effective === 100);
    test('未设置状态 valid', result.status === 'valid');
  }

  // ============================================================
  // Test 4: validateBoundedIntEnvVar 合法值
  // ============================================================
  {
    const result = validateBoundedIntEnvVar('TEST', '500', 100, 1000);
    test('合法值', result.effective === 500);
    test('合法状态', result.status === 'valid');
  }

  // ============================================================
  // Test 5: validateBoundedIntEnvVar 超出上限
  // ============================================================
  {
    const result = validateBoundedIntEnvVar('TEST', '2000', 100, 1000);
    test('超限被裁剪', result.effective === 1000);
    test('超限状态 capped', result.status === 'capped');
    test('超限有消息', result.message !== undefined);
  }

  // ============================================================
  // Test 6: validateBoundedIntEnvVar 无效值
  // ============================================================
  {
    const result1 = validateBoundedIntEnvVar('TEST', 'abc', 100, 1000);
    test('无效值使用默认', result1.effective === 100);
    test('无效状态 invalid', result1.status === 'invalid');

    const result2 = validateBoundedIntEnvVar('TEST', '-5', 100, 1000);
    test('负值使用默认', result2.effective === 100);
    test('负值状态 invalid', result2.status === 'invalid');

    const result3 = validateBoundedIntEnvVar('TEST', '0', 100, 1000);
    test('0 值使用默认', result3.effective === 100);
    test('0 值状态 invalid', result3.status === 'invalid');
  }

  // ============================================================
  // Test 7: validateBoundedIntEnvVar 空字符串
  // ============================================================
  {
    const result = validateBoundedIntEnvVar('TEST', '', 100, 1000);
    test('空字符串使用默认', result.effective === 100);
    test('空字符串状态 valid', result.status === 'valid');
  }

  // ============================================================
  // Test 8: createCombinedAbortSignal 基本创建
  // ============================================================
  {
    const { signal, cleanup } = createCombinedAbortSignal(undefined);
    test('基本创建有 signal', signal instanceof AbortSignal);
    test('基本创建未 abort', !signal.aborted);
    cleanup();
  }

  // ============================================================
  // Test 9: createCombinedAbortSignal 传播父 signal
  // ============================================================
  {
    const ac = new AbortController();
    const { signal, cleanup } = createCombinedAbortSignal(ac.signal);
    test('子 signal 未 abort', !signal.aborted);
    ac.abort();
    test('父 abort 后子也 abort', signal.aborted);
    cleanup();
  }

  // ============================================================
  // Test 10: createCombinedAbortSignal 传播 signalB
  // ============================================================
  {
    const acA = new AbortController();
    const acB = new AbortController();
    const { signal, cleanup } = createCombinedAbortSignal(acA.signal, {
      signalB: acB.signal,
    });
    test('双 signal 未 abort', !signal.aborted);
    acB.abort();
    test('B abort 后组合 abort', signal.aborted);
    cleanup();
  }

  // ============================================================
  // Test 11: createCombinedAbortSignal 超时
  // ============================================================
  {
    const { signal, cleanup } = createCombinedAbortSignal(undefined, {
      timeoutMs: 50,
    });
    test('超时前未 abort', !signal.aborted);
    await new Promise(resolve => setTimeout(resolve, 100));
    test('超时后 abort', signal.aborted);
    cleanup();
  }

  // ============================================================
  // Test 12: createCombinedAbortSignal 已 abort 的父 signal
  // ============================================================
  {
    const ac = new AbortController();
    ac.abort();
    const { signal, cleanup } = createCombinedAbortSignal(ac.signal);
    test('已 abort 父 signal 立即 abort', signal.aborted);
    cleanup();
  }

  // ============================================================
  // Test 13: createCombinedAbortSignal cleanup 阻止超时
  // ============================================================
  {
    const { signal, cleanup } = createCombinedAbortSignal(undefined, {
      timeoutMs: 50,
    });
    cleanup(); // 清理 timer
    await new Promise(resolve => setTimeout(resolve, 100));
    test('cleanup 后超时不触发', !signal.aborted);
  }

  // ============================================================
  // Test 14: createCombinedAbortSignal cleanup 移除监听
  // ============================================================
  {
    const ac = new AbortController();
    const { signal, cleanup } = createCombinedAbortSignal(ac.signal);
    cleanup();
    ac.abort();
    test('cleanup 后父 abort 不传播', !signal.aborted);
  }

  // ============================================================
  // 汇总
  // ============================================================
  console.log(`\nEnv utils tests: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
