/**
 * StateMachine 测试
 *
 * 运行: npx tsx src/services/state_machine.test.ts
 */

import { StateMachine } from './state_machine.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

function testBasicTransition() {
  const machine = new StateMachine('idle', {
    idle: { start: 'running' },
    running: { stop: 'idle' },
  });

  assert(machine.getState() === 'idle', 'should start in idle state');

  machine.transition('start');
  assert(machine.getState() === 'running', 'should transition to running');

  machine.transition('stop');
  assert(machine.getState() === 'idle', 'should transition back to idle');

  console.log('✓ testBasicTransition');
}

function testInvalidTransition() {
  const machine = new StateMachine('idle', {
    idle: { start: 'running' },
    running: { stop: 'idle' },
  });

  let threw = false;
  try {
    machine.transition('stop');
  } catch (e) {
    threw = true;
  }

  assert(threw === true, 'should throw on invalid transition');
  assert(machine.getState() === 'idle', 'should remain in idle state');

  console.log('✓ testInvalidTransition');
}

function testOnEnter() {
  let entered = '';
  const machine = new StateMachine('idle', {
    idle: { start: 'running' },
    running: { stop: 'idle' },
  });

  machine.onEnter('running', () => {
    entered = 'running';
  });

  machine.transition('start');
  assert(entered === 'running', 'should call onEnter callback');

  console.log('✓ testOnEnter');
}

function testOnExit() {
  let exited = '';
  const machine = new StateMachine('idle', {
    idle: { start: 'running' },
    running: { stop: 'idle' },
  });

  machine.onExit('idle', () => {
    exited = 'idle';
  });

  machine.transition('start');
  assert(exited === 'idle', 'should call onExit callback');

  console.log('✓ testOnExit');
}

function testCanTransition() {
  const machine = new StateMachine('idle', {
    idle: { start: 'running' },
    running: { stop: 'idle' },
  });

  assert(machine.canTransition('start') === true, 'should allow valid transition');
  assert(machine.canTransition('stop') === false, 'should not allow invalid transition');

  console.log('✓ testCanTransition');
}

function testMultipleTransitions() {
  const machine = new StateMachine('idle', {
    idle: { start: 'running', pause: 'paused' },
    running: { stop: 'idle', pause: 'paused' },
    paused: { resume: 'running', stop: 'idle' },
  });

  machine.transition('start');
  assert(machine.getState() === 'running', 'should be running');

  machine.transition('pause');
  assert(machine.getState() === 'paused', 'should be paused');

  machine.transition('resume');
  assert(machine.getState() === 'running', 'should be running again');

  console.log('✓ testMultipleTransitions');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function runTests() {
  try {
    testBasicTransition();
    testInvalidTransition();
    testOnEnter();
    testOnExit();
    testCanTransition();
    testMultipleTransitions();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
