interface ApiHeaderBuilderOptions {
  apiKey: string;
  version?: string;
  userAgent?: string;
}

export class ApiHeaderBuilder {
  private options: ApiHeaderBuilderOptions;
  private betaFeatures: Set<string>;
  private requestId: string | null;
  private streaming: boolean;
  private custom: Record<string, string>;

  constructor(
    options: ApiHeaderBuilderOptions,
    betaFeatures: Set<string> = new Set(),
    requestId: string | null = null,
    streaming = false,
    custom: Record<string, string> = {}
  ) {
    this.options = options;
    this.betaFeatures = new Set(betaFeatures);
    this.requestId = requestId;
    this.streaming = streaming;
    this.custom = { ...custom };
  }

  private clone(overrides: Partial<{
    betaFeatures: Set<string>;
    requestId: string | null;
    streaming: boolean;
    custom: Record<string, string>;
  }>): ApiHeaderBuilder {
    return new ApiHeaderBuilder(
      this.options,
      overrides.betaFeatures ?? this.betaFeatures,
      overrides.requestId ?? this.requestId,
      overrides.streaming ?? this.streaming,
      overrides.custom ?? this.custom
    );
  }

  withBeta(feature: string): ApiHeaderBuilder {
    const newSet = new Set(this.betaFeatures);
    newSet.add(feature);
    return this.clone({ betaFeatures: newSet });
  }

  withRequestId(id: string): ApiHeaderBuilder {
    return this.clone({ requestId: id });
  }

  withStreaming(): ApiHeaderBuilder {
    return this.clone({ streaming: true });
  }

  withCustom(name: string, value: string): ApiHeaderBuilder {
    return this.clone({ custom: { ...this.custom, [name]: value } });
  }

  build(): Record<string, string> {
    const headers: Record<string, string> = {
      "x-api-key": this.options.apiKey,
      "anthropic-version": this.options.version ?? "2023-06-01",
      "content-type": "application/json",
      "user-agent": this.options.userAgent ?? "tsclaude/1.0.0",
    };

    if (this.betaFeatures.size > 0) {
      headers["anthropic-beta"] = [...this.betaFeatures].join(",");
    }

    if (this.requestId) {
      headers["x-request-id"] = this.requestId;
    }

    if (this.streaming) {
      headers["accept"] = "text/event-stream";
    }

    for (const [k, v] of Object.entries(this.custom)) {
      headers[k] = v;
    }

    return headers;
  }
}
