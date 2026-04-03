import { describe, it, expect } from 'bun:test';
import { ErrorRecovery } from './error_recovery.js';

describe('ErrorRecovery', () => {
  it('should detect recoverable errors', () => {
    const recovery = new ErrorRecovery();
    expect(recovery.isRecoverable(new Error('ECONNRESET'))).toBe(true);
    expect(recovery.isRecoverable(new Error('Invalid API key'))).toBe(false);
  });

  it('should suggest recovery action', () => {
    const recovery = new ErrorRecovery();
    const action = recovery.suggestAction(new Error('rate limit'));
    expect(action).toContain('retry');
  });

  it('should track recovery attempts', () => {
    const recovery = new ErrorRecovery();
    expect(recovery.canAttemptRecovery('error1')).toBe(true);
    recovery.recordAttempt('error1');
    recovery.recordAttempt('error1');
    recovery.recordAttempt('error1');
    expect(recovery.canAttemptRecovery('error1')).toBe(false);
  });
});
