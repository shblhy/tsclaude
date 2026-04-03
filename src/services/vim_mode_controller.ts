export type VimMode = "INSERT" | "NORMAL" | "VISUAL" | "COMMAND";

type Transitions = Partial<Record<string, VimMode>>;

const TRANSITIONS: Record<VimMode, Transitions> = {
  INSERT: { Escape: "NORMAL" },
  NORMAL: { i: "INSERT", a: "INSERT", v: "VISUAL", ":": "COMMAND" },
  VISUAL: { Escape: "NORMAL", i: "INSERT" },
  COMMAND: { Escape: "NORMAL" },
};

export class VimModeController {
  private _mode: VimMode = "INSERT";
  private _history: VimMode[] = ["INSERT"];
  private _changeCount = 0;

  get mode(): VimMode {
    return this._mode;
  }

  get history(): VimMode[] {
    return [...this._history];
  }

  get modeChangeCount(): number {
    return this._changeCount;
  }

  handleKey(key: string): void {
    const next = TRANSITIONS[this._mode][key];
    if (next !== undefined) {
      this._mode = next;
      this._history.push(next);
      this._changeCount++;
    }
  }

  isNormalMode(): boolean {
    return this._mode === "NORMAL";
  }

  isInsertMode(): boolean {
    return this._mode === "INSERT";
  }

  reset(): void {
    this._mode = "INSERT";
    this._history = ["INSERT"];
    this._changeCount = 0;
  }
}
