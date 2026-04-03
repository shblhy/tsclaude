export interface VertexAIRequestAdapterOptions {
  project: string;
  location?: string;
  accessToken?: string;
}

const ANTHROPIC_VERSION = "vertex-2023-10-16";

const MODEL_ID_MAP: Record<string, string> = {
  "claude-3-5-sonnet-20241022": "claude-3-5-sonnet-v2@20241022",
  "claude-3-5-haiku-20241022": "claude-3-5-haiku@20241022",
  "claude-3-opus-20240229": "claude-3-opus@20240229",
  "claude-3-sonnet-20240229": "claude-3-sonnet@20240229",
  "claude-3-haiku-20240307": "claude-3-haiku@20240307",
};

export class VertexAIRequestAdapter {
  readonly project: string;
  readonly location: string;
  private readonly _accessToken: string;

  constructor(opts: VertexAIRequestAdapterOptions) {
    this.project = opts.project;
    this.location = opts.location ?? "us-east5";
    this._accessToken = opts.accessToken ?? "";
  }

  static fromServiceAccount(sa: { project_id: string }): VertexAIRequestAdapter {
    return new VertexAIRequestAdapter({ project: sa.project_id });
  }

  get providerName(): string {
    return "vertex";
  }

  toVertexModelId(anthropicModel: string): string {
    return MODEL_ID_MAP[anthropicModel] ?? anthropicModel;
  }

  endpointUrl(vertexModelId: string): string {
    return `https://${this.location}-aiplatform.googleapis.com/v1/projects/${this.project}/locations/${this.location}/publishers/anthropic/models/${vertexModelId}:streamRawPredict`;
  }

  wrapRequest(body: Record<string, unknown>): Record<string, unknown> {
    const { model: _model, ...rest } = body;
    return { ...rest, anthropic_version: ANTHROPIC_VERSION };
  }

  unwrapResponse(raw: Record<string, unknown>): Record<string, unknown> {
    return raw;
  }

  buildAuthHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this._accessToken}`,
      "Content-Type": "application/json",
    };
  }

  isStreamingSupported(): boolean {
    return true;
  }
}
