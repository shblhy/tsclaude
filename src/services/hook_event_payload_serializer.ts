const VALID_HOOKS = new Set(["PreToolUse", "PostToolUse", "Notification", "Stop", "SessionEnd"]);

export type HookName = "PreToolUse" | "PostToolUse" | "Notification" | "Stop" | "SessionEnd";

export type HookEventPayload =
  | { hook: "PreToolUse"; toolName: string; toolInput: unknown; sessionId: string }
  | { hook: "PostToolUse"; toolName: string; toolInput: unknown; toolResult: unknown; sessionId: string }
  | { hook: "Notification"; message: string; sessionId: string }
  | { hook: "Stop"; stopReason: string; sessionId: string }
  | { hook: "SessionEnd"; sessionId: string };

export interface HookEventPayloadSerializerOptions {
  version?: string;
}

export class HookEventPayloadSerializer {
  private readonly _version: string | undefined;

  constructor(opts: HookEventPayloadSerializerOptions = {}) {
    this._version = opts.version;
  }

  serialize(payload: HookEventPayload): string {
    const obj: Record<string, unknown> = {
      ...payload,
      timestamp: Date.now(),
    };
    if (this._version !== undefined) {
      obj.version = this._version;
    }
    return JSON.stringify(obj);
  }

  deserialize(raw: string): Record<string, unknown> {
    return JSON.parse(raw) as Record<string, unknown>;
  }

  isValidHookName(name: string): name is HookName {
    return VALID_HOOKS.has(name);
  }
}
