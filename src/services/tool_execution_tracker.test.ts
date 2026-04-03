import { ToolExecutionTracker } from './tool_execution_tracker';

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}: ${e.message}`);
    process.exit(1);
  }
}

function assert(condition: boolean, msg: string) {
  if (!condition) throw new Error(msg);
}

async function main() {
  await test('should track tool execution lifecycle', () => {
    const tracker = new ToolExecutionTracker();
    const execId = tracker.startExecution('Read', { file_path: '/test.ts' });
    assert(tracker.isExecuting(execId), 'Should be executing');
    assert(tracker.getCurrentTool(execId) === 'Read', 'Should track tool name');
    tracker.endExecution(execId, false);
    assert(!tracker.isExecuting(execId), 'Should not be executing after end');
  });

  await test('should track multiple concurrent executions', () => {
    const tracker = new ToolExecutionTracker();
    const id1 = tracker.startExecution('Read', {});
    const id2 = tracker.startExecution('Write', {});
    assert(tracker.getActiveCount() === 2, 'Should have 2 active');
    tracker.endExecution(id1, false);
    assert(tracker.getActiveCount() === 1, 'Should have 1 active');
    tracker.endExecution(id2, false);
    assert(tracker.getActiveCount() === 0, 'Should have 0 active');
  });

  await test('should get execution details', () => {
    const tracker = new ToolExecutionTracker();
    const input = { file_path: '/test.ts' };
    const execId = tracker.startExecution('Read', input);
    const details = tracker.getExecutionDetails(execId);
    assert(details !== null, 'Should have details');
    assert(details!.toolName === 'Read', 'Should match tool name');
    assert(JSON.stringify(details!.input) === JSON.stringify(input), 'Should match input');
  });

  await test('should list all active executions', () => {
    const tracker = new ToolExecutionTracker();
    tracker.startExecution('Read', {});
    tracker.startExecution('Write', {});
    const active = tracker.getActiveExecutions();
    assert(active.length === 2, 'Should have 2 active executions');
  });

  console.log('✅ All tests passed');
}

main();
