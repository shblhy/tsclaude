/**
 * ApiEndpointResolver - API 端点解析器
 *
 * 对应 Claude Code 支持的四种部署路径：
 * - Direct: api.anthropic.com（默认）
 * - Bedrock: <region>.bedrock-runtime.amazonaws.com
 * - Vertex: <region>-aiplatform.googleapis.com
 * - Foundry: 自定义企业 endpoint
 */

export enum ApiProvider {
  Anthropic = 'anthropic',
  Bedrock = 'bedrock',
  Vertex = 'vertex',
  Foundry = 'foundry',
}

export interface ApiEndpointResolverOptions {
  provider: ApiProvider;
  /** 自定义 base URL（Direct/Foundry 使用） */
  baseUrl?: string;
  /** 区域（Bedrock/Vertex 使用） */
  region?: string;
  /** GCP 项目 ID（Vertex 使用） */
  projectId?: string;
}

export class ApiEndpointResolver {
  private readonly opts: ApiEndpointResolverOptions;

  constructor(opts: ApiEndpointResolverOptions) {
    this.opts = opts;
  }

  /** 解析出完整的 API base URL */
  resolve(): string {
    switch (this.opts.provider) {
      case ApiProvider.Anthropic:
        return this.opts.baseUrl ?? 'https://api.anthropic.com';

      case ApiProvider.Bedrock: {
        if (!this.opts.region) throw new Error('Bedrock provider requires region');
        return `https://${this.opts.region}.bedrock-runtime.amazonaws.com`;
      }

      case ApiProvider.Vertex: {
        if (!this.opts.region) throw new Error('Vertex provider requires region');
        if (!this.opts.projectId) throw new Error('Vertex provider requires projectId');
        return `https://${this.opts.region}-aiplatform.googleapis.com/v1/projects/${this.opts.projectId}`;
      }

      case ApiProvider.Foundry: {
        if (!this.opts.baseUrl) throw new Error('Foundry provider requires baseUrl');
        return this.opts.baseUrl;
      }
    }
  }

  /** 从已知 URL 检测 API provider */
  static detectProvider(url: string): ApiProvider {
    if (url.includes('bedrock-runtime.amazonaws.com')) return ApiProvider.Bedrock;
    if (url.includes('aiplatform.googleapis.com')) return ApiProvider.Vertex;
    if (url.includes('anthropic.com')) return ApiProvider.Anthropic;
    return ApiProvider.Foundry;
  }

  /** 验证 URL 格式是否合法（必须是 HTTPS） */
  static validate(url: string): boolean {
    if (!url) return false;
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }
}
