export class AbortSignalCoordinator {
  private controllers: Map<string, AbortController> = new Map();
  private cleanupFns: Map<string, () => void> = new Map();

  create(id: string): AbortSignal {
    const ctrl = new AbortController();
    this.controllers.set(id, ctrl);
    return ctrl.signal;
  }

  derive(parentSignal: AbortSignal, id: string): AbortSignal {
    const ctrl = new AbortController();
    this.controllers.set(id, ctrl);

    if (parentSignal.aborted) {
      ctrl.abort(parentSignal.reason);
      this.controllers.delete(id);
      return ctrl.signal;
    }

    const onParentAbort = () => {
      ctrl.abort(parentSignal.reason);
      this.controllers.delete(id);
      this.cleanupFns.delete(id);
    };

    parentSignal.addEventListener('abort', onParentAbort, { once: true });
    this.cleanupFns.set(id, () => {
      parentSignal.removeEventListener('abort', onParentAbort);
    });

    return ctrl.signal;
  }

  abort(id: string, reason?: unknown): void {
    const ctrl = this.controllers.get(id);
    if (ctrl) {
      ctrl.abort(reason);
      this.controllers.delete(id);
      this.cleanupFns.get(id)?.();
      this.cleanupFns.delete(id);
    }
  }

  abortAll(reason?: unknown): void {
    for (const [id, ctrl] of this.controllers) {
      ctrl.abort(reason);
      this.cleanupFns.get(id)?.();
    }
    this.controllers.clear();
    this.cleanupFns.clear();
  }

  activeCount(): number {
    return this.controllers.size;
  }
}
