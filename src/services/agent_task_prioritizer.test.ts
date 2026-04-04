/**
 * TDD: AgentTaskPrioritizer - Agent 任务优先级排序器
 *
 * 测试覆盖：
 * 1. 添加任务到队列
 * 2. 按优先级高低排序
 * 3. 取出最高优先级任务
 * 4. 空队列取任务返回null
 * 5. 相同优先级按FIFO顺序
 * 6. 设置任务优先级提升
 * 7. 移除指定任务
 * 8. 获取队列长度
 * 9. 查看队列（不取出）
 * 10. 清空队列
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AgentTaskPrioritizer, TaskPriority } from './agent_task_prioritizer.js';

describe('AgentTaskPrioritizer', () => {
  it('adds tasks to the queue', () => {
    const pq = new AgentTaskPrioritizer();
    pq.add({ id: 't1', name: 'Task 1', priority: TaskPriority.Normal });
    assert.equal(pq.size, 1);
  });

  it('returns tasks in priority order', () => {
    const pq = new AgentTaskPrioritizer();
    pq.add({ id: 't1', name: 'Low', priority: TaskPriority.Low });
    pq.add({ id: 't2', name: 'High', priority: TaskPriority.High });
    pq.add({ id: 't3', name: 'Normal', priority: TaskPriority.Normal });
    const first = pq.poll();
    assert.equal(first?.name, 'High');
  });

  it('returns null when queue is empty', () => {
    const pq = new AgentTaskPrioritizer();
    assert.equal(pq.poll(), null);
  });

  it('respects FIFO order for same-priority tasks', () => {
    const pq = new AgentTaskPrioritizer();
    pq.add({ id: 't1', name: 'First', priority: TaskPriority.Normal });
    pq.add({ id: 't2', name: 'Second', priority: TaskPriority.Normal });
    const first = pq.poll();
    assert.equal(first?.name, 'First');
  });

  it('updates priority of an existing task', () => {
    const pq = new AgentTaskPrioritizer();
    pq.add({ id: 't1', name: 'LowTask', priority: TaskPriority.Low });
    pq.add({ id: 't2', name: 'NormalTask', priority: TaskPriority.Normal });
    pq.setPriority('t1', TaskPriority.Critical);
    const first = pq.poll();
    assert.equal(first?.id, 't1');
  });

  it('removes a task by id', () => {
    const pq = new AgentTaskPrioritizer();
    pq.add({ id: 't1', name: 'Task', priority: TaskPriority.Normal });
    pq.remove('t1');
    assert.equal(pq.size, 0);
  });

  it('peeks at highest priority without removing', () => {
    const pq = new AgentTaskPrioritizer();
    pq.add({ id: 't1', name: 'High', priority: TaskPriority.High });
    const peeked = pq.peek();
    assert.equal(peeked?.name, 'High');
    assert.equal(pq.size, 1); // Still in queue
  });

  it('clears all tasks', () => {
    const pq = new AgentTaskPrioritizer();
    pq.add({ id: 't1', name: 'A', priority: TaskPriority.High });
    pq.add({ id: 't2', name: 'B', priority: TaskPriority.Low });
    pq.clear();
    assert.equal(pq.size, 0);
  });

  it('processes critical tasks before high', () => {
    const pq = new AgentTaskPrioritizer();
    pq.add({ id: 't1', name: 'High', priority: TaskPriority.High });
    pq.add({ id: 't2', name: 'Critical', priority: TaskPriority.Critical });
    const first = pq.poll();
    assert.equal(first?.name, 'Critical');
  });

  it('returns correct queue size after multiple operations', () => {
    const pq = new AgentTaskPrioritizer();
    pq.add({ id: 't1', name: 'A', priority: TaskPriority.High });
    pq.add({ id: 't2', name: 'B', priority: TaskPriority.Low });
    pq.add({ id: 't3', name: 'C', priority: TaskPriority.Normal });
    pq.poll();
    pq.remove('t2');
    assert.equal(pq.size, 1);
  });
});
