import { describe, it, expect, beforeEach } from 'vitest';
import { ToolApprovalGate } from './tool_approval_gate';

describe('ToolApprovalGate', () => {
  let gate: ToolApprovalGate;

  beforeEach(() => {
    gate = new ToolApprovalGate();
  });

  it('queues a tool call for approval', () => {
    gate.enqueue({ id: 'call-1', toolName: 'Write', input: { path: '/tmp/a.txt' } });
    expect(gate.pendingCount()).toBe(1);
  });

  it('approve removes the call from pending', () => {
    gate.enqueue({ id: 'call-1', toolName: 'Write', input: {} });
    gate.approve('call-1');
    expect(gate.pendingCount()).toBe(0);
  });

  it('deny removes the call and records denial', () => {
    gate.enqueue({ id: 'call-1', toolName: 'Bash', input: {} });
    gate.deny('call-1', 'dangerous command');
    expect(gate.pendingCount()).toBe(0);
    expect(gate.denials()).toHaveLength(1);
    expect(gate.denials()[0].reason).toBe('dangerous command');
  });

  it('isApproved returns true after approval', () => {
    gate.enqueue({ id: 'call-1', toolName: 'Edit', input: {} });
    gate.approve('call-1');
    expect(gate.isApproved('call-1')).toBe(true);
  });

  it('isDenied returns true after denial', () => {
    gate.enqueue({ id: 'call-1', toolName: 'Bash', input: {} });
    gate.deny('call-1', 'blocked');
    expect(gate.isDenied('call-1')).toBe(true);
  });

  it('approveAll approves all pending calls', () => {
    gate.enqueue({ id: 'a', toolName: 'Write', input: {} });
    gate.enqueue({ id: 'b', toolName: 'Edit', input: {} });
    gate.approveAll();
    expect(gate.pendingCount()).toBe(0);
    expect(gate.isApproved('a')).toBe(true);
    expect(gate.isApproved('b')).toBe(true);
  });

  it('denyAll denies all pending calls', () => {
    gate.enqueue({ id: 'x', toolName: 'Bash', input: {} });
    gate.enqueue({ id: 'y', toolName: 'Write', input: {} });
    gate.denyAll('bulk deny');
    expect(gate.pendingCount()).toBe(0);
    expect(gate.isDenied('x')).toBe(true);
    expect(gate.isDenied('y')).toBe(true);
  });

  it('unknown id is neither approved nor denied', () => {
    expect(gate.isApproved('unknown')).toBe(false);
    expect(gate.isDenied('unknown')).toBe(false);
  });

  it('pendingCalls returns list of pending items', () => {
    gate.enqueue({ id: 'p1', toolName: 'Read', input: {} });
    const pending = gate.pendingCalls();
    expect(pending).toHaveLength(1);
    expect(pending[0].id).toBe('p1');
  });

  it('stats summarises approved/denied counts', () => {
    gate.enqueue({ id: '1', toolName: 'Write', input: {} });
    gate.enqueue({ id: '2', toolName: 'Bash', input: {} });
    gate.approve('1');
    gate.deny('2', 'reason');
    const s = gate.stats();
    expect(s.approved).toBe(1);
    expect(s.denied).toBe(1);
    expect(s.pending).toBe(0);
  });
});
