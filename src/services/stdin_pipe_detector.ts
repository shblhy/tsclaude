export type RunMode = "interactive" | "pipe";

export interface StdinPipeDetectorOptions {
  /** Whether stdin is a TTY. Pass `process.stdin.isTTY` in production. */
  isTTY: boolean;
  /** Whether stdin has pending data available. */
  hasData?: boolean;
}

export class StdinPipeDetector {
  private readonly _isTTY: boolean;
  private readonly _hasData: boolean;

  constructor(opts: StdinPipeDetectorOptions) {
    this._isTTY = opts.isTTY;
    this._hasData = opts.hasData ?? false;
  }

  isInteractive(): boolean {
    return this._isTTY;
  }

  isPiped(): boolean {
    return !this._isTTY;
  }

  get mode(): RunMode {
    return this._isTTY ? "interactive" : "pipe";
  }

  hasStdinData(): boolean {
    return this._hasData;
  }

  /** True when we should read stdin before prompting the user. */
  shouldReadStdin(): boolean {
    return this.isPiped() && this._hasData;
  }

  summary(): string {
    if (this.shouldReadStdin()) {
      return "Running in pipe mode with stdin data available";
    }
    if (this.isPiped()) {
      return "Running in pipe mode, no stdin data";
    }
    return "Running in interactive mode";
  }
}
