export interface DecisionContext {
  decision: "ALLOW" | "DENY";
  tool: string;
  mode: string;
  rule?: string;
  source?: "user" | "rule" | "auto";
}

export class PermissionDecisionExplainer {
  explain(ctx: DecisionContext): string {
    const { decision, tool, mode, rule, source } = ctx;

    if (mode === "bypassPermissions") {
      return `${tool} was ${decision === "ALLOW" ? "allowed" : "denied"} because bypass permissions mode is active — all tool calls are automatically allowed.`;
    }

    if (mode === "plan") {
      return `${tool} was denied because the session is running in plan mode, which disallows write and execution operations.`;
    }

    if (mode === "auto") {
      return `${tool} was ${decision === "ALLOW" ? "allowed" : "denied"} by the auto-mode classifier that evaluates command safety at runtime.`;
    }

    if (decision === "ALLOW") {
      if (source === "user") {
        return `${tool} was allowed because the user explicitly approved this operation.`;
      }
      if (rule) {
        return `${tool} was allowed because it matched the allow rule "${rule}".`;
      }
      return `${tool} was allowed by the default permission policy.`;
    }

    // DENY
    if (rule) {
      return `${tool} was denied because it matched the deny rule "${rule}".`;
    }
    return `${tool} was denied by the permission policy in ${mode} mode.`;
  }

  shortExplain(ctx: DecisionContext): string {
    const { decision, tool, rule } = ctx;
    if (rule) return `${decision}: ${tool} matched rule "${rule}"`;
    return `${decision}: ${tool} (mode: ${ctx.mode})`;
  }

  toMarkdown(ctx: DecisionContext): string {
    const explanation = this.explain(ctx);
    return `**${ctx.decision}** — ${explanation}`;
  }
}
