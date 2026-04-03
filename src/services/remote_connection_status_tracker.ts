type ConnectionStatus = 'connecting' | 'connected' | 'reconnecting' | 'disconnected';

interface StatusRecord {
  status: ConnectionStatus;
  timestamp: number;
}

export class RemoteConnectionStatusTracker {
  private status: ConnectionStatus = 'disconnected';
  private history: StatusRecord[] = [];
  private connectedAt: number | null = null;

  constructor() {
    this.history.push({ status: 'disconnected', timestamp: Date.now() });
  }

  getStatus(): ConnectionStatus {
    return this.status;
  }

  setStatus(status: ConnectionStatus): void {
    this.status = status;
    this.history.push({ status, timestamp: Date.now() });
    if (status === 'connected') {
      this.connectedAt = Date.now();
    } else if (status === 'disconnected') {
      this.connectedAt = null;
    }
  }

  isConnected(): boolean {
    return this.status === 'connected';
  }

  getStatusHistory(): StatusRecord[] {
    return [...this.history];
  }

  getConnectionDuration(): number | null {
    if (this.connectedAt === null) return null;
    return Date.now() - this.connectedAt;
  }
}
