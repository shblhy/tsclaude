export type TelemetryStatus = 'unknown' | 'opted-in' | 'opted-out';

export class TelemetryOptInTracker {
  private status: TelemetryStatus = 'unknown';

  getStatus(): TelemetryStatus { return this.status; }
  isEnabled(): boolean { return this.status === 'opted-in'; }
  shouldAskConsent(): boolean { return this.status === 'unknown'; }
  optIn(): void { this.status = 'opted-in'; }
  optOut(): void { this.status = 'opted-out'; }
  getConsentMessage(): string {
    return 'Help improve Claude Code by sharing anonymous usage data. You can change this at any time.';
  }
}
