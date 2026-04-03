export type NodeSignal = NodeJS.Signals;

export interface SignalForwarderOptions {
  onError?: (err: Error, signal: NodeSignal) => void;
}

interface Registration {
  id: string;
  signal: NodeSignal;
  handler: () => void;
  processHandler: () => void;
}

let nextId = 0;

export class ProcessSignalForwarder {
  private opts: SignalForwarderOptions;
  private registrations: Map<string, Registration> = new Map();

  constructor(opts: SignalForwarderOptions = {}) {
    this.opts = opts;
  }

  register(signal: NodeSignal, handler: () => void): string {
    const id = `sig_${++nextId}`;
    const processHandler = () => {
      try {
        handler();
      } catch (e) {
        if (this.opts.onError) {
          this.opts.onError(e as Error, signal);
        }
      }
    };
    process.on(signal, processHandler);
    this.registrations.set(id, { id, signal, handler, processHandler });
    return id;
  }

  deregister(id: string): void {
    const reg = this.registrations.get(id);
    if (reg) {
      process.off(reg.signal, reg.processHandler);
      this.registrations.delete(id);
    }
  }

  deregisterAll(): void {
    for (const reg of this.registrations.values()) {
      process.off(reg.signal, reg.processHandler);
    }
    this.registrations.clear();
  }

  simulate(signal: NodeSignal): void {
    for (const reg of this.registrations.values()) {
      if (reg.signal === signal) {
        reg.processHandler();
      }
    }
  }

  registeredSignals(): NodeSignal[] {
    const signals = new Set<NodeSignal>();
    for (const reg of this.registrations.values()) {
      signals.add(reg.signal);
    }
    return [...signals];
  }

  handlerCount(signal: NodeSignal): number {
    let count = 0;
    for (const reg of this.registrations.values()) {
      if (reg.signal === signal) count++;
    }
    return count;
  }
}
