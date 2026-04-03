export class ErrorRecovery {
  private attempts = new Map<string, number>();
  private readonly maxAttempts = 3;

  isRecoverable(error: Error): boolean {
    const msg = error.message.toLowerCase();
    return msg.includes('econnreset') || 
           msg.includes('timeout') || 
           msg.includes('rate limit');
  }

  suggestAction(error: Error): string {
    const msg = error.message.toLowerCase();
    if (msg.includes('rate limit')) return 'Wait and retry after delay';
    if (msg.includes('timeout')) return 'Retry with longer timeout';
    if (msg.includes('econnreset')) return 'Retry connection';
    return 'No recovery action available';
  }

  canAttemptRecovery(errorId: string): boolean {
    return (this.attempts.get(errorId) ?? 0) < this.maxAttempts;
  }

  recordAttempt(errorId: string): void {
    this.attempts.set(errorId, (this.attempts.get(errorId) ?? 0) + 1);
  }
}
