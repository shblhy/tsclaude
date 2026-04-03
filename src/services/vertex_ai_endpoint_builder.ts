export class VertexAiEndpointBuilder {
  private readonly BASE_DOMAIN = 'aiplatform.googleapis.com';
  private readonly API_VERSION = 'v1';

  buildEndpoint(project: string, region: string, model: string): string {
    const publisher = this.buildPublisherPath('anthropic', model);
    return `https://${region}-${this.BASE_DOMAIN}/${this.API_VERSION}/projects/${project}/locations/${region}/${publisher}:rawPredict`;
  }

  buildStreamEndpoint(project: string, region: string, model: string): string {
    const publisher = this.buildPublisherPath('anthropic', model);
    return `https://${region}-${this.BASE_DOMAIN}/${this.API_VERSION}/projects/${project}/locations/${region}/${publisher}:streamRawPredict`;
  }

  parseProjectFromEndpoint(url: string): string | null {
    const match = url.match(/\/projects\/([^/]+)\//);
    return match ? match[1] : null;
  }

  isVertexEndpoint(url: string): boolean {
    return url.includes(this.BASE_DOMAIN);
  }

  buildAuthHeader(token: string): Record<string, string> {
    return { Authorization: `Bearer ${token}` };
  }

  getSupportedRegions(): string[] {
    return ['us-central1', 'us-east1', 'us-west1', 'europe-west1', 'asia-northeast1'];
  }

  buildPublisherPath(publisher: string, model: string): string {
    return `publishers/${publisher}/models/${model}`;
  }
}
