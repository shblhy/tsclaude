export class AbortFenceController {
  private _controller: AbortController;
  private _children: AbortFenceController[] = [];
  private _parentSignal?: AbortSignal;

  constructor(parentSignal?: AbortSignal) {
    this._controller = new AbortController();
    this._parentSignal = parentSignal;

    if (parentSignal) {
      if (parentSignal.aborted) {
        this._controller.abort(parentSignal.reason);
      } else {
        parentSignal.addEventListener("abort", () => {
          this._controller.abort(parentSignal.reason);
        });
      }
    }
  }

  get signal(): AbortSignal {
    return this._controller.signal;
  }

  get isAborted(): boolean {
    return this._controller.signal.aborted;
  }

  get childCount(): number {
    return this._children.length;
  }

  abort(reason?: unknown): void {
    this._controller.abort(reason);
    for (const child of this._children) {
      if (!child.isAborted) {
        child.abort(reason);
      }
    }
  }

  createChildFence(): AbortFenceController {
    const child = new AbortFenceController(this._controller.signal);
    this._children.push(child);
    return child;
  }
}
