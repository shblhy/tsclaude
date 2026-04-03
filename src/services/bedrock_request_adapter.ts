export interface BedrockRequestAdapterOptions {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

const ANTHROPIC_VERSION = "bedrock-2023-05-31";

// Simple model name → Bedrock model ID mapping
const MODEL_ID_MAP: Record<string, string> = {
  "claude-3-5-sonnet-20241022": "anthropic.claude-3-5-sonnet-20241022-v2:0",
  "claude-3-5-haiku-20241022": "anthropic.claude-3-5-haiku-20241022-v1:0",
  "claude-3-opus-20240229": "anthropic.claude-3-opus-20240229-v1:0",
  "claude-3-sonnet-20240229": "anthropic.claude-3-sonnet-20240229-v1:0",
  "claude-3-haiku-20240307": "anthropic.claude-3-haiku-20240307-v1:0",
};

export class BedrockRequestAdapter {
  readonly region: string;
  private readonly _accessKeyId: string;
  private readonly _secretAccessKey: string;

  constructor(opts: BedrockRequestAdapterOptions) {
    this.region = opts.region;
    this._accessKeyId = opts.accessKeyId ?? "";
    this._secretAccessKey = opts.secretAccessKey ?? "";
  }

  static fromArn(arn: string): BedrockRequestAdapter {
    // arn:aws:bedrock:<region>::...
    const parts = arn.split(":");
    const region = parts[3] ?? "us-east-1";
    return new BedrockRequestAdapter({ region });
  }

  get providerName(): string {
    return "bedrock";
  }

  toBedrockModelId(anthropicModel: string): string {
    return MODEL_ID_MAP[anthropicModel] ?? `anthropic.${anthropicModel}`;
  }

  endpointUrl(): string {
    return `https://bedrock-runtime.${this.region}.amazonaws.com`;
  }

  wrapRequest(body: Record<string, unknown>): Record<string, unknown> {
    const { model: _model, ...rest } = body;
    return { ...rest, anthropic_version: ANTHROPIC_VERSION };
  }

  buildAuthHeaders(_body: string): Record<string, string> {
    const now = new Date();
    const amzDate = now.toISOString().replace(/[:-]/g, "").replace(/\.\d{3}/, "");
    const headers: Record<string, string> = { "x-amz-date": amzDate };
    if (this._accessKeyId) {
      headers["Authorization"] = `AWS4-HMAC-SHA256 Credential=${this._accessKeyId}`;
    }
    return headers;
  }

  unwrapResponse(bedrockResp: Record<string, unknown>): Record<string, unknown> {
    return { ...bedrockResp };
  }

  isStreamingSupported(): boolean {
    return true;
  }
}
