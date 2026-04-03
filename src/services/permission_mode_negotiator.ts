export type PermissionMode = "default" | "acceptEdits" | "plan" | "bypassPermissions" | "dontAsk" | "auto";

type PriorityLevel = "policy" | "flag" | "user" | "project" | "default";

interface Options {
  disableBypassPermissions?: boolean;
}

export class PermissionModeNegotiator {
  private settings = new Map<PriorityLevel, PermissionMode>();
  private readonly priorityOrder: PriorityLevel[] = ["policy", "flag", "user", "project", "default"];
  private readonly disableBypassPermissions: boolean;

  constructor(options: Options = {}) {
    this.disableBypassPermissions = options.disableBypassPermissions ?? false;
    this.settings.set("default", "default");
  }

  applyPolicySetting(mode: PermissionMode): void {
    this.settings.set("policy", mode);
  }

  applyFlagSetting(mode: PermissionMode): void {
    this.settings.set("flag", mode);
  }

  applyUserSetting(mode: PermissionMode): void {
    this.settings.set("user", mode);
  }

  applyProjectSetting(mode: PermissionMode): void {
    this.settings.set("project", mode);
  }

  currentMode(): PermissionMode {
    for (const level of this.priorityOrder) {
      const mode = this.settings.get(level);
      if (mode !== undefined) {
        if (this.disableBypassPermissions && mode === "bypassPermissions") {
          continue;
        }
        return mode;
      }
    }
    return "default";
  }

  effectiveSource(): PriorityLevel {
    for (const level of this.priorityOrder) {
      const mode = this.settings.get(level);
      if (mode !== undefined) {
        if (this.disableBypassPermissions && mode === "bypassPermissions") {
          continue;
        }
        return level;
      }
    }
    return "default";
  }

  isPermissive(): boolean {
    const mode = this.currentMode();
    return mode === "auto" || mode === "bypassPermissions";
  }

  isReadOnly(): boolean {
    return this.currentMode() === "plan";
  }

  reset(): void {
    this.settings.clear();
    this.settings.set("default", "default");
  }
}
