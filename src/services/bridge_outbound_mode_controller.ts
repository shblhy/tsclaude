type BridgeMode = 'full' | 'outbound-only';

const INBOUND_ALLOWED_IN_OUTBOUND_ONLY = new Set(['ping']);

export class BridgeOutboundModeController {
  private outboundOnly = false;

  isOutboundOnly(): boolean {
    return this.outboundOnly;
  }

  enableOutboundOnly(): void {
    this.outboundOnly = true;
  }

  disableOutboundOnly(): void {
    this.outboundOnly = false;
  }

  shouldProcessInbound(messageType: string): boolean {
    if (!this.outboundOnly) return true;
    return INBOUND_ALLOWED_IN_OUTBOUND_ONLY.has(messageType);
  }

  canSendOutbound(_messageType: string): boolean {
    return true;
  }

  getMode(): BridgeMode {
    return this.outboundOnly ? 'outbound-only' : 'full';
  }
}
